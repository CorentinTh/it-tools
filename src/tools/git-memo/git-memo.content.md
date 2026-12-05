## Configuration

Set your global identity

```shell
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

List your Git configuration

```shell
git config --list
```

## Get started

Initialize a repository in the current directory

```shell
git init
```

Clone an existing repository

```shell
git clone [url]
```

Check the state of your working tree and staging area

```shell
git status
```

## Staging and committing

Stage all changes in the current directory and its subdirectories

```shell
git add .
```

Stage a specific file

```shell
git add [file]
```

Commit staged changes

```shell
git commit -m "commit message"
```

Commit modifications and deletions to tracked files

```shell
git commit -am "commit message"
```

`-am` does not include new, untracked files. Stage those with `git add` first.

Amend the previous commit without changing its message

```shell
git commit --amend --no-edit
```

`--amend` replaces the previous commit with a new one. Avoid amending commits that have already been shared.

## Branching

List local branches

```shell
git branch
```

Create a branch

```shell
git branch [branch-name]
```

Switch to a branch

```shell
git switch [branch-name]
```

Create and switch to a new branch

```shell
git switch -c [branch-name]
```

Rename the current branch

```shell
git branch -m [new-name]
```

Delete a merged branch

```shell
git branch -d [branch-name]
```

Force-delete a branch, even if it has not been merged

```shell
git branch -D [branch-name]
```

Use `-D` carefully: commits reachable only from that branch may become difficult to recover.

## Remote repositories

List configured remotes and their URLs

```shell
git remote -v
```

Add a remote repository

```shell
git remote add origin [url]
```

Download remote updates without integrating them into your current branch

```shell
git fetch origin
```

Download updates and integrate them into the current branch

```shell
git pull
```

Upload commits to the configured remote branch

```shell
git push
```

Push a new branch and set its upstream

```shell
git push -u origin [branch-name]
```

## Undo and recovery

Unstage a file while keeping its working-tree changes

```shell
git restore --staged [file]
```

Discard unstaged changes in a file

```shell
git restore [file]
```

Move the current branch back one commit and keep the changes staged

```shell
git reset --soft HEAD~1
```

Move the current branch back one commit and keep the changes unstaged

```shell
git reset HEAD~1
```

For either command, replace `1` with `N` to move back `N` commits (for example, `HEAD~3` means three commits).

Permanently discard the latest commit and its changes from the working tree

```shell
git reset --hard HEAD~1
```

**Warning:** `--hard` can permanently discard uncommitted changes. It also removes the selected commits from the current branch.

Reset the current branch to match a remote branch

```shell
git fetch origin
git reset --hard origin/[branch-name]
```

**Warning:** This can discard local commits and uncommitted changes that are not on the remote branch.

## Inspection

View commit history

```shell
git log
```

View a compact commit history

```shell
git log --oneline
```

View unstaged changes

```shell
git diff
```

View staged changes

```shell
git diff --staged
```

## Miscellaneous

Rename the local `master` branch to `main`

```shell
git branch -m master main
```

Check the installed Git version

```shell
git --version
```

Add file patterns to `.gitignore` to keep matching untracked files out of Git.
