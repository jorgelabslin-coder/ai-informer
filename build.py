from jinja2 import Environment, FileSystemLoader
import json
import os
import shutil

# Configuration
DATA_FILE = "/images/proyectos/ai_informer/data/certifications.json"
TEMPLATE_DIR = "/images/proyectos/ai_informer/web/templates"
DIST_DIR = "/images/proyectos/ai_informer/dist"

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
        current_year=2024
    )

    # Write to dist
    with open(os.path.join(DIST_DIR, 'index.html'), 'w') as f:
        f.write(output)
    
    print(f"Build complete! Files written to {DIST_DIR}")

if __name__ == "__main__":
    build()
