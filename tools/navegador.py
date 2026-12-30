"""Chrome instalado localmente ou Chromium gerenciado pelo Playwright."""
import os
import shutil
from pathlib import Path

def chrome():
    mac = Path('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
    return os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or (str(mac) if mac.is_file() else None)
