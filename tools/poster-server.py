from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
class Handler(SimpleHTTPRequestHandler):
 def do_POST(self):
  if not re.fullmatch(r'/__build_posters__/(single|pair)-\d{2}\.png',self.path):self.send_error(404);return
  n=int(self.headers.get('Content-Length','0'))
  if n<=0 or n>20_000_000:self.send_error(400);return
  data=self.rfile.read(n)
  if not data.startswith(b'\x89PNG\r\n\x1a\n'):self.send_error(400);return
  target=Path('posters')/self.path.rsplit('/',1)[-1];target.write_bytes(data);self.send_response(200);self.end_headers();self.wfile.write(b'OK')
ThreadingHTTPServer(('127.0.0.1',4182),Handler).serve_forever()
