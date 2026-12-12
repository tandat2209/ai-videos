#!/usr/bin/env python3
"""Geometry checks and diagnostic overlays. Python stdlib + installed FFmpeg/FFprobe."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import subprocess
import sys

DEFAULT_PROFILE = Path(__file__).resolve().parents[1] / 'references' / 'profile.json'


def number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def scaled_profile(profile, width, height, padding):
    if not all(number(v) and v > 0 for v in (width, height)):
        raise ValueError('Canvas dimensions must be positive finite numbers.')
    base = profile['canvas']
    sx, sy = width / base['width'], height / base['height']
    if abs(sx - sy) > max(sx, sy) * .001:
        raise ValueError('Aspect ratio differs from profile. Reframe or use a matching measured profile; do not stretch it.')
    if not number(padding) or padding < 0:
        raise ValueError('Padding must be a nonnegative number in profile-canvas pixels.')
    def scale(rect):
        values = [rect[k] for k in ('x', 'y', 'width', 'height')]
        if not all(number(v) for v in values) or rect['width'] <= 0 or rect['height'] <= 0:
            raise ValueError('Invalid profile rectangle.')
        return dict(x=rect['x']*sx, y=rect['y']*sy, width=rect['width']*sx, height=rect['height']*sy)
    outer = scale(profile['safeOuter'])
    px, py = padding*sx, padding*sy
    inner = dict(x=outer['x']+px, y=outer['y']+py, width=outer['width']-2*px, height=outer['height']-2*py)
    if inner['width'] <= 0 or inner['height'] <= 0:
        raise ValueError('Padding consumes the safe area.')
    cutouts = [dict(id=r['id'], **scale(r)) for r in profile.get('cutouts', [])]
    padded = [dict(id=r['id'], x=r['x']-px, y=r['y']-py, width=r['width']+2*px, height=r['height']+2*py) for r in cutouts]
    return outer, inner, cutouts, padded


def contains(outer, box):
    eps = 1e-7
    return (box['x'] >= outer['x']-eps and box['y'] >= outer['y']-eps
            and box['x']+box['width'] <= outer['x']+outer['width']+eps
            and box['y']+box['height'] <= outer['y']+outer['height']+eps)


def overlaps(a, b):
    eps = 1e-7
    return (a['x'] < b['x']+b['width']-eps and a['x']+a['width'] > b['x']+eps
            and a['y'] < b['y']+b['height']-eps and a['y']+a['height'] > b['y']+eps)


def save(path, data):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(path.name+'.tmp')
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n')
    temporary.replace(path)


def metadata(args, profile):
    return dict(profile=profile['id'], profileVersion=profile['version'], placement=args.placement,
                sourcePlacement=profile['sourcePlacement'], organicUse=profile['organicUse'],
                padding=args.padding, paddingAuthority=profile['paddingAuthority'], limits=profile['limits'],
                visualInspection='pending', liveAppVerification='pending')


def check(args, profile):
    if Path(args.bounds).resolve() == Path(args.output).resolve():
        raise ValueError('Use a separate report path; do not overwrite the bounds manifest.')
    manifest = json.loads(Path(args.bounds).read_text())
    width, height = manifest['canvas']['width'], manifest['canvas']['height']
    _, inner, _, cutouts = scaled_profile(profile, width, height, args.padding)
    items = manifest.get('items', [])
    failures, evaluated, allowed_bleed = [], 0, []
    for item in items:
        if not item.get('critical', True):
            allowed_bleed.append(dict(id=item.get('id', 'unnamed'), role=item.get('role'),
                                      reason=item.get('reason'), protectedDetails=item.get('protectedDetails', [])))
            continue
        values = [item.get(k) for k in ('x', 'y', 'width', 'height')]
        if not all(number(v) for v in values) or item['width'] <= 0 or item['height'] <= 0:
            raise ValueError('Bounds need finite x/y and positive width/height: '+str(item.get('id')))
        evaluated += 1
        reasons = []
        if not contains(inner, item):
            reasons.append('outside-padded-safe-outer')
        reasons += ['overlaps-'+c['id'] for c in cutouts if overlaps(item, c)]
        if reasons:
            failures.append(dict(id=item.get('id'), frame=item.get('frame'), role=item.get('role'), reasons=reasons, bounds={k:item[k] for k in ('x','y','width','height')}))
    status = 'unverified' if not evaluated else 'fail' if failures else 'pass-for-supplied-bounds'
    report = dict(**metadata(args, profile), status=status, canvas=manifest['canvas'],
                  measurement=manifest.get('measurement', {'method':'unspecified'}),
                  evaluated=evaluated, failures=failures, allowedBleed=allowed_bleed,
                  coverage='Only supplied boxes/frames; not an automatic full-video certificate.')
    save(args.output, report)
    print(json.dumps(dict(status=status, evaluated=evaluated, failures=len(failures), report=str(args.output)), ensure_ascii=False))
    return 2 if status == 'unverified' else 1 if failures else 0


def overlay(args, profile):
    source = Path(args.input).resolve()
    output = Path(args.output).resolve()
    if source == output or output.suffix.lower() != '.png':
        raise ValueError('Use a separate .png output; source media must not be overwritten.')
    info = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(source)]))
    stream = next(s for s in info['streams'] if s['codec_type'] == 'video')
    width, height = stream['width'], stream['height']
    outer, inner, cutouts, padded = scaled_profile(profile, width, height, args.padding)
    bands = [dict(x=0,y=0,width=width,height=outer['y']),
             dict(x=0,y=outer['y']+outer['height'],width=width,height=height-outer['y']-outer['height']),
             dict(x=0,y=outer['y'],width=outer['x'],height=outer['height']),
             dict(x=outer['x']+outer['width'],y=outer['y'],width=width-outer['x']-outer['width'],height=outer['height'])] + cutouts
    filters = [f'select=eq(n\\,{args.frame})', 'format=rgb24']
    def box(r, color, thickness):
        return 'drawbox='+':'.join([f'x={round(r["x"])}',f'y={round(r["y"])}',f'w={round(r["width"])}',f'h={round(r["height"])}',f'color={color}',f't={thickness}'])
    filters += [box(r,'red@0.30','fill') for r in bands if r['width'] > 0 and r['height'] > 0]
    # The selected standard profile has one lower-right notch. Outline the padded union.
    if len(padded) != 1:
        raise ValueError('Overlay currently requires a single lower-right notch; check supports multiple cutouts.')
    original = cutouts[0]
    if (abs(original['x']+original['width']-outer['x']-outer['width']) > 1e-7
            or abs(original['y']+original['height']-outer['y']-outer['height']) > 1e-7):
        raise ValueError('Overlay needs a lower-right corner notch matching the outer safe box.')
    notch = padded[0]
    upper = dict(x=inner['x'],y=inner['y'],width=inner['width'],height=notch['y']-inner['y'])
    lower = dict(x=inner['x'],y=notch['y'],width=notch['x']-inner['x'],height=inner['y']+inner['height']-notch['y'])
    filters += [box(r,'0x52e1a8@0.95',3) for r in [upper,lower] if r['width'] > 0 and r['height'] > 0]
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = output.with_name(output.stem+'.tmp.png')
    temporary.unlink(missing_ok=True)
    try:
        subprocess.run(['ffmpeg','-v','error','-y','-i',str(source),'-vf',','.join(filters),'-fps_mode','vfr','-frames:v','1',str(temporary)], check=True)
        if not temporary.exists():
            raise ValueError('Requested frame was not decoded.')
        temporary.replace(output)
    finally:
        temporary.unlink(missing_ok=True)
    report = dict(**metadata(args, profile), status='overlay-only-not-a-pass', source=str(source),
                  sourceSha256=hashlib.sha256(source.read_bytes()).hexdigest(), frame=args.frame,
                  canvas=dict(width=width,height=height), output=str(output),
                  legend=dict(red='UI occlusion risk for protected text/focal details; imagery may extend underneath',
                              green='padded information-safe area, not a render boundary; 24px default is local policy'))
    save(output.with_suffix('.json'), report)
    print(json.dumps(dict(status=report['status'], output=str(output))))
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    for name in ['check','overlay']:
        p = sub.add_parser(name)
        p.add_argument('--profile', type=Path, default=DEFAULT_PROFILE)
        p.add_argument('--placement', choices=['organic-conservative-proxy','standard-infeed-ad'], default='organic-conservative-proxy')
        p.add_argument('--padding', type=float, default=24)
        p.add_argument('--output', required=True, type=Path)
        if name == 'check': p.add_argument('--bounds', required=True, type=Path)
        else:
            p.add_argument('--input', required=True, type=Path)
            p.add_argument('--frame', type=int, default=0)
    args = parser.parse_args()
    try:
        if getattr(args, 'frame', 0) < 0: raise ValueError('Frame must be nonnegative.')
        profile = json.loads(args.profile.read_text())
        return check(args, profile) if args.command == 'check' else overlay(args, profile)
    except (ValueError, KeyError, OSError, StopIteration, subprocess.SubprocessError) as error:
        print('Safe-zone check error: '+str(error), file=sys.stderr)
        return 2

if __name__ == '__main__':
    sys.exit(main())
