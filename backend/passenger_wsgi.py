"""Entry point cPanel's Passenger/"Setup Python App" looks for.

cPanel auto-generates a stub file with this exact name when you create the
Python App — replace its contents with this. It must sit in the same
directory as manage.py (the app's "Application Root" in cPanel).
"""

import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

from django.core.wsgi import get_wsgi_application  # noqa: E402

application = get_wsgi_application()
