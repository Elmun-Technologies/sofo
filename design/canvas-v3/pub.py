import os
import json,sys
fs=['canvas.json']+sys.argv[1:]
print(json.dumps([{'as':'project/'+(f if f.endswith('.json') else f+'.dc.html'),'path':os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','project','')+(f if f.endswith('.json') else f+'.dc.html')} for f in fs]))
