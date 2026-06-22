import os
import shutil
import stat

def remove_readonly(func, path, excinfo):
    # Handle read-only file removal issues on Windows
    os.chmod(path, stat.S_IWRITE)
    func(path)

def main():
    workspace_dir = os.path.dirname(os.path.abspath(__file__))
    commits_dir = os.path.join(workspace_dir, "Commits")
    
    # Root repository git folder (DO NOT DELETE)
    main_git = os.path.join(commits_dir, ".git")
    
    deleted_count = 0
    # Search for nested .git directories in subfolders
    for root, dirs, files in os.walk(commits_dir):
        # Prevent walking into any encountered .git folder
        if '.git' in dirs:
            git_dir = os.path.join(root, '.git')
            if os.path.abspath(git_dir) != os.path.abspath(main_git):
                print(f"Removing nested Git folder: {git_dir}")
                try:
                    shutil.rmtree(git_dir, onerror=remove_readonly)
                    deleted_count += 1
                except Exception as e:
                    print(f"Error removing {git_dir}: {e}")
            # Do not walk inside the subfolder's .git
            dirs.remove('.git')
            
    print(f"\nCleanup complete. Successfully deleted {deleted_count} nested .git folders.")

if __name__ == "__main__":
    main()
