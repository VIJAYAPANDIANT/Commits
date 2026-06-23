import os
import json

GITHUB_REPOS = {
    "Airline Reservation System": "https://github.com/VIJAYAPANDIANT/Airline-Reservation-System",
    "COVID-19 Data Analytics": "https://github.com/VIJAYAPANDIANT/COVID-19-Data-Analytics",
    "Hospital Management Database": "https://github.com/VIJAYAPANDIANT/Hospital-Management-Database",
    "Online Retail Sales Database Design": "https://github.com/VIJAYAPANDIANT/Online-Retail-Sales-Database-Design",
    "SQL Task 1": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task1",
    "SQL Task 2": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task2",
    "SQL Task 3": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task3",
    "SQL Task 4": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task4",
    "SQL Task 5": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task5",
    "SQL Task 6": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task6",
    "SQL Task 7": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task7",
    "SQL Task 8": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task8",
    "SQL Task 9": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task9",
    "SQL Task 10": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task10",
    "SQL Task 11": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task11",
    "SQL Task 12": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task12",
    "SQL Task 13": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task13",
    "SQL Task 14": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task14",
    "SQL Task 15": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task15",
    "SQL Task 16": "https://github.com/VIJAYAPANDIANT/Elevate-Labs-SQL-Task16"
}

def get_projects(commits_dir):
    projects = []
    
    # List all entries in the commits directory
    if not os.path.exists(commits_dir):
        print(f"Error: {commits_dir} does not exist")
        return []
        
    entries = sorted(os.listdir(commits_dir))
    
    for entry in entries:
        path = os.path.join(commits_dir, entry)
        if not os.path.isdir(path) or entry in ['.git', 'SQL-Internship-Portfolio']:
            continue
            
        # We found a project folder
        project_name = entry
        
        # Determine category and task index
        category = "Major Project"
        task_number = None
        
        if "SQL Task" in project_name:
            category = "Internship Task"
            try:
                task_number = int(project_name.replace("SQL Task", "").strip())
            except ValueError:
                task_number = project_name
        elif "EL SQL Task" in project_name:
            category = "Internship Task"
            try:
                task_number = int(project_name.replace("EL SQL Task", "").strip())
            except ValueError:
                task_number = project_name
        elif "Task" in project_name:
            category = "Internship Task"
            try:
                import re
                nums = re.findall(r'\d+', project_name)
                if nums:
                    task_number = int(nums[0])
                else:
                    task_number = project_name
            except ValueError:
                task_number = project_name
            
        # Read README.md or Readme.md
        readme_content = ""
        readme_path = None
        for filename in ['README.md', 'Readme.md', 'readme.md']:
            test_path = os.path.join(path, filename)
            if os.path.exists(test_path):
                readme_path = test_path
                break
                
        # Also check one level deep (e.g. nested folder in Online Retail Sales)
        if not readme_path:
            for sub_entry in os.listdir(path):
                sub_path = os.path.join(path, sub_entry)
                if os.path.isdir(sub_path) and sub_entry != '.git':
                    for filename in ['README.md', 'Readme.md', 'readme.md']:
                        test_path = os.path.join(sub_path, filename)
                        if os.path.exists(test_path):
                            readme_path = test_path
                            path = sub_path  # Point project path to nested path
                            break
                    if readme_path:
                        break
                        
        if readme_path:
            try:
                with open(readme_path, 'r', encoding='utf-8', errors='ignore') as f:
                    readme_content = f.read()
            except Exception as e:
                print(f"Error reading readme in {entry}: {e}")
                
        # Find all .sql files in this directory recursively
        sql_files = []
        for root, dirs, files in os.walk(path):
            if '.git' in root:
                continue
            for file in files:
                if file.endswith('.sql'):
                    file_path = os.path.join(root, file)
                    rel_path = os.path.relpath(file_path, path)
                    try:
                        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                            sql_content = f.read()
                        sql_files.append({
                            "name": file,
                            "path": rel_path.replace('\\', '/'),
                            "content": sql_content
                        })
                    except Exception as e:
                        print(f"Error reading SQL file {file_path}: {e}")
                        
        # Sort sql files by name
        sql_files = sorted(sql_files, key=lambda x: x['name'])
        
        # Clean displayName
        display_name = project_name
        if display_name.startswith("EL SQL Task"):
            display_name = display_name.replace("EL SQL Task", "SQL Task ")
        
        # Clean readme content of "Elevate Labs" and "Elevate Lab"
        import re
        clean_readme = re.sub(r'(?i)Elevate\s+Labs?', 'SQL Internship', readme_content)
        clean_readme = re.sub(r'(?i)elevate_labs_db', 'sql_internship_db', clean_readme)
        clean_readme = re.sub(r'(?i)vijay@elevate\.in', 'vijay@internship.in', clean_readme)

        projects.append({
            "id": project_name.replace(" ", "-").lower(),
            "displayName": display_name,
            "category": category,
            "taskNumber": task_number,
            "readme": clean_readme,
            "sqlFiles": sql_files,
            "githubRepo": GITHUB_REPOS.get(project_name, "")
        })
        
    # Sort projects: major projects first, then tasks sorted numerically by taskNumber
    def sort_projects_key(p):
        is_task = 1 if p["category"] == "Internship Task" else 0
        task_num = p["taskNumber"] if p["taskNumber"] is not None else 0
        if isinstance(task_num, str):
            task_num = 999
        return (is_task, task_num, p["displayName"])
        
    projects = sorted(projects, key=sort_projects_key)
    return projects

def main():
    workspace_dir = os.path.dirname(os.path.abspath(__file__))
    commits_dir = os.path.abspath(os.path.join(workspace_dir, ".."))
    
    print(f"Scanning projects in: {commits_dir}")
    projects = get_projects(commits_dir)
    print(f"Found {len(projects)} projects on disk.")
    
    # Read existing projects from data.js if it exists
    data_js_path = os.path.join(workspace_dir, "data.js")
    existing_projects = []
    if os.path.exists(data_js_path):
        try:
            with open(data_js_path, 'r', encoding='utf-8') as f:
                content = f.read()
            # Extract JSON from "const PROJECTS_DATA = [...];"
            prefix = "const PROJECTS_DATA = "
            idx = content.find(prefix)
            if idx != -1:
                json_str = content[idx + len(prefix):].strip()
                if json_str.endswith(';'):
                    json_str = json_str[:-1].strip()
                existing_projects = json.loads(json_str)
                print(f"Loaded {len(existing_projects)} existing projects from database.")
        except Exception as e:
            print(f"Error loading existing data.js: {e}")
            
    # Merge projects: new scanned projects replace existing ones by ID
    project_map = {p["id"]: p for p in existing_projects}
    for p in projects:
        project_map[p["id"]] = p
        
    # Re-sort merged projects
    def sort_projects_key(p):
        is_task = 1 if p["category"] == "Internship Task" else 0
        task_num = p["taskNumber"] if p["taskNumber"] is not None else 0
        if isinstance(task_num, str):
            try:
                task_num = int(task_num)
            except ValueError:
                task_num = 999
        return (is_task, task_num, p["displayName"])
        
    merged_projects = sorted(project_map.values(), key=sort_projects_key)
    print(f"Total projects in database after merge: {len(merged_projects)}")
    
    # Structure data as JSON
    json_data = json.dumps(merged_projects, indent=2)
    
    js_content = f"""// This file is auto-generated by generate_data.py. Do not edit manually.
const PROJECTS_DATA = {json_data};
"""
    
    with open(data_js_path, 'w', encoding='utf-8') as f:
        f.write(js_content)
        
    print(f"Successfully generated {data_js_path}")

if __name__ == "__main__":
    main()
