# Git Cheatsheet

## Configuration

Set your global config:

```bash
git config --global user.name "[name]"
git config --global user.email "[email]"
```

Check your Git configuration:

```bash
git config --list
```

## Get started

Create a Git repository:

```bash
git init
```

Clone an existing Git repository:

```bash
git clone [url]
```

Check the current status:

```bash
git status
```

## Staging and committing

Add all changes to staging:

```bash
git add .
```

Add a specific file to staging:

```bash
git add [file]
```

Commit staged changes:

```bash
git commit -m "[commit message]"
```

Commit all tracked changes:

```bash
git commit -am "[commit message]"
```

> **Note:** `-am` does not include new files. Use `git add` first to include them.

Add new modifications to the last commit without changing its message:

```bash
git commit --amend --no-edit
```

> **Note:** `--amend` replaces the last commit with an updated one. Avoid using it on commits already shared with others.

## Branching

List local branches:

```bash
git branch
```

Create a new branch:

```bash
git branch [branch-name]
```

Switch to another branch:

```bash
git switch [branch-name]
```

Create and switch to a new branch:

```bash
git switch -c [branch-name]
```

Rename the current branch:

```bash
git branch -m [new-name]
```

Delete a merged branch:

```bash
git branch -d [branch-name]
```

Force-delete a branch:

```bash
git branch -D [branch-name]
```

> **Note:** `-D` can delete a branch even if it has not been merged. Use it carefully.

## Remote repositories

Check connected remote repositories:

```bash
git remote -v
```

Add a remote repository:

```bash
git remote add origin [url]
```

Download updates from remote:

```bash
git fetch origin
```

Download and update your local branch:

```bash
git pull
```

Upload commits to GitHub:

```bash
git push
```

Upload a new branch to GitHub:

```bash
git push -u origin [branch-name]
```

## Undo and recovery

Remove a file from staging:

```bash
git restore --staged [file]
```

Undo changes in a file:

```bash
git restore [file]
```

Undo the last commit and keep changes staged:

```bash
git reset --soft HEAD~1
```

Undo the last commit and keep changes unstaged:

```bash
git reset HEAD~1
```

> **Note:** Replace `1` with `N` to undo multiple commits. For example, `HEAD~3` means three commits.

Undo the last commit and discard its changes:

```bash
git reset --hard HEAD~1
```

> **Warning:** `--hard` can permanently delete uncommitted changes and remove commits from your current branch.

Reset your branch to match the remote branch:

```bash
git fetch origin
git reset --hard origin/[branch-name]
```

> **Warning:** This can remove local commits and changes that are not on the remote branch.

## Inspection

View commit history:

```bash
git log
```

View a shorter commit history:

```bash
git log --oneline
```

View changes that are not staged:

```bash
git diff
```

View changes that are staged:

```bash
git diff --staged
```

## Miscellaneous

Rename the local `master` branch to `main`:

```bash
git branch -m master main
```

Check the installed Git version:

```bash
git --version
```

Add file patterns to `.gitignore` to exclude files from Git tracking.
