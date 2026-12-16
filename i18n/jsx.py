"""Find Cyrillic text pieces in JS string literals / template text, and replace them."""
import re
CYR = re.compile('[А-Яа-яЁё]')

def scan(src):
    """yield (start, end) of text pieces inside string literals and template text."""
    i, n = 0, len(src); out = []
    stack = []  # template nesting: brace depth counters
    def tmpl(i):
        # inside template literal starting after backtick at i
        start = i
        while i < n:
            c = src[i]
            if c == '\\': i += 2; continue
            if c == '`':
                out.append((start, i)); return i + 1
            if c == '$' and i + 1 < n and src[i + 1] == '{':
                out.append((start, i)); i = code(i + 2, '}'); start = i; continue
            i += 1
        return i
    def code(i, until=None):
        depth = 0
        while i < n:
            c = src[i]
            if c == '/' and src[i+1:i+2] == '/':
                j = src.find('\n', i); i = n if j < 0 else j; continue
            if c == '/' and src[i+1:i+2] == '*':
                j = src.find('*/', i + 2); i = n if j < 0 else j + 2; continue
            if c in '\'"':
                q = c; j = i + 1
                while j < n and src[j] != q:
                    j += 2 if src[j] == '\\' else 1
                out.append((i + 1, j)); i = j + 1; continue
            if c == '`':
                i = tmpl(i + 1); continue
            if c == '/' :
                # regex literal heuristic: previous non-space char is one of ( , = : [ ! & | ? { } ; return
                k = i - 1
                while k >= 0 and src[k] in ' \t\n': k -= 1
                if k < 0 or src[k] in '(,=:[!&|?{};+-*%<>~^' or src[max(0,k-5):k+1].endswith('return'):
                    j = i + 1; inclass = False
                    while j < n:
                        if src[j] == '\\': j += 2; continue
                        if src[j] == '[': inclass = True
                        elif src[j] == ']': inclass = False
                        elif src[j] == '/' and not inclass: break
                        elif src[j] == '\n': break
                        j += 1
                    i = j + 1; continue
            if until:
                if c == '{': depth += 1
                elif c == '}':
                    if depth == 0: return i + 1
                    depth -= 1
            i += 1
        return i
    code(0)
    return [(a, b) for a, b in out if CYR.search(src[a:b])]

def pieces(src):
    return [src[a:b] for a, b in scan(src)]

def apply(src, tr):
    spans = scan(src); res = []; last = 0; miss = []
    for a, b in spans:
        t = src[a:b]
        res.append(src[last:a])
        if t in tr:
            q = src[a - 1]
            v = tr[t].replace('\\', '\\\\') if False else tr[t]
            if q == "'": v = v.replace("'", "\\'")
            elif q == '"': v = v.replace('"', '\\"')
            else: v = v.replace('`', '\\`').replace('${', '\\${')
            v = v.replace('\n', '\\n') if q in '\'"' else v
            res.append(v)
        else: res.append(t); miss.append(t)
        last = b
    res.append(src[last:])
    return ''.join(res), miss
