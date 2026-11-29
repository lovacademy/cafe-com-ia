"""Import an authorized snapshot from the existing extension admin audience.
Dry-run by default. Does not send email, create accounts or alter the source.
"""
import argparse
import json
import re
from datetime import datetime
from send_contacts import rest

def prepare(rows):
    if not isinstance(rows,list):
        raise ValueError("Expected an array of audience rows")
    approved={}
    rejected=0
    for row in rows:
        if not isinstance(row,dict):
            raise ValueError("Invalid audience row")
        email=str(row.get("email") or "").strip().lower()
        if (row.get("consent") is not True or row.get("eligible") is not True
            or "optout" not in row or row["optout"] is not None
            or len(email)>254 or not re.fullmatch(r"[^@\s<>;,]+@[^@\s<>;,]+\.[^@\s<>;,]+",email)):
            rejected+=1
            continue
        created=row.get("created_at")
        if created is not None and not isinstance(created,str):
            raise ValueError("Invalid registration timestamp")
        approved[email]={"email":email,"registered_at":created,"authorized":True,"opted_out":False}
    return list(approved.values()),rejected

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("snapshot",help="Private JSON array exported from authenticated audience")
    parser.add_argument("--apply",action="store_true")
    args=parser.parse_args()
    with open(args.snapshot,encoding="utf-8") as f:
        rows=json.load(f)
    eligible,rejected=prepare(rows)
    print("Rows: {}; authorized unique: {}; excluded: {}".format(len(rows),len(eligible),rejected))
    if not args.apply:
        print("Dry-run only. No changes.")
        return
    count=0
    for i in range(0,len(eligible),500):
        result=rest("rpc/cafe_import_extension_leads","POST",{"p_rows":eligible[i:i+500]})
        if not isinstance(result,int):
            raise RuntimeError("Unexpected import response")
        count+=result
    print("New subscriptions: {}".format(count))

if __name__=="__main__":
    main()
