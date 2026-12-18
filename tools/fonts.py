"""Turn the Noto Sans SC variable TrueType file into printable body and heading faces."""
import argparse
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

parser=argparse.ArgumentParser()
parser.add_argument('source',type=Path)
parser.add_argument('dest',type=Path)
args=parser.parse_args()
args.dest.mkdir(parents=True,exist_ok=True)
for weight in (420,700):
    font=TTFont(args.source)
    instantiateVariableFont(font,{'wght':weight},inplace=True)
    font['name'].setName(f'LifeWindowsReader-{weight}',6,3,1,1033)
    font.save(args.dest/f'noto-{weight}.ttf')
