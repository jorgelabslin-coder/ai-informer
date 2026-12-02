from datetime import datetime

from jinja2 import Environment, FileSystemLoader
import json
import os
import shutil
import sys

# Configuration
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "data/certifications.json")
TEMPLATE_DIR = os.path.join(BASE_DIR, "web/templates")
DIST_DIR = os.path.join(BASE_DIR, "dist")

def build():
    # Ensure dist directory exists and is clean
    if os.path.exists(DIST_DIR):
        shutil.rmtree(DIST_DIR)
    os.makedirs(DIST_DIR)

    # Load data
    with open(DATA_FILE, 'r') as f:
        data = json.load(f)

    # Set up Jinja2
    env = Environment(loader=FileSystemLoader(TEMPLATE_DIR))
    template = env.get_template('index.html')

    # Render
    output = template.render(
        certifications=data['certifications'],
        notices=data['notices'],
        current_year=datetime.now().year
    )

    # Write to dist
    with open(os.path.join(DIST_DIR, 'index.html'), 'w') as f:
        f.write(output)

    print(f"Build complete! Files written to {DIST_DIR}")

if __name__ == "__main__":
    build()
