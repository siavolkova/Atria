import re
EXPR = r'(\$\{(?:[^{}]|\{[^{}]*\})*\}|\d+)'
def pre(src):
    src = re.sub(EXPR + r'-й дом', r'дом \1', src)
    src = re.sub(EXPR + r'-м доме', r'доме \1', src)
    return src
