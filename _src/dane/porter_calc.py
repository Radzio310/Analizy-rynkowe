import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from data import T
order = ["P", "E", "S", "T", "Ś", "L"]
for t in T:
    assert abs(sum(v[2] for v in t[3]) - 1) < 1e-9, t[1]
    assert all(-5 <= v[1] <= 5 for v in t[3])
def pick(t, kind):
    v = t[3]
    if kind == "O": return sorted(v, key=lambda x: (-x[1], -x[2]))[0]
    if kind == "P": return sorted(v, key=lambda x: (x[1], -x[2]))[0]
    if kind == "R":
        s = sorted(v, key=lambda x: -x[2]); assert s[0][2] > s[1][2]; return s[0]
    if kind == "S": return sorted(v, key=lambda x: (x[2], -abs(x[1])))[0]
res = {k: {t[1]: pick(t, k) for t in T} for k in "OPRS"}
avg = lambda l: round(sum(l) / len(l), 2) if l else None
def run():
    print("PICKS")
    for t in T:
        print(t[1], [(k, res[k][t[1]][0][:4], res[k][t[1]][1]) for k in "OPRS"])
    print("SFERA n | O P R S | R+ n+ R- n- | rozp O-P")
    for s in order:
        ids = [t[1] for t in T if t[0] == s]
        row = [avg([res[k][i][1] for i in ids]) for k in "OPRS"]
        pos = [res["R"][i][1] for i in ids if res["R"][i][1] > 0]
        neg = [res["R"][i][1] for i in ids if res["R"][i][1] < 0]
        print(s, len(ids), row, "R+", avg(pos), len(pos), "R-", avg(neg), len(neg), "rozp", round(row[0] - row[1], 2))
    ids = [t[1] for t in T]
    print("ALL", len(ids), [avg([res[k][i][1] for i in ids]) for k in "OPRS"])
    print("spread / EV per trend")
    for t in sorted(T, key=lambda t: -(max(v[1] for v in t[3]) - min(v[1] for v in t[3]))):
        print(t[1], max(v[1] for v in t[3]) - min(v[1] for v in t[3]), "EV", round(sum(v[1] * v[2] for v in t[3]), 2))
if __name__ == "__main__":
    run()
