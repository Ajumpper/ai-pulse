from __future__ import annotations

import os
import subprocess
from pathlib import Path

from ai_pulse.config import ROOT


def publish_git(paths: list[Path], message: str, push: bool = True) -> None:
    repo = ROOT
    rels = []
    for path in paths:
        rels.append(str(path.resolve().relative_to(repo)))
    env = os.environ.copy()
    env.setdefault("GIT_AUTHOR_NAME", "ai-pulse")
    env.setdefault("GIT_AUTHOR_EMAIL", "ai-pulse@users.noreply.github.com")
    env.setdefault("GIT_COMMITTER_NAME", env["GIT_AUTHOR_NAME"])
    env.setdefault("GIT_COMMITTER_EMAIL", env["GIT_AUTHOR_EMAIL"])
    subprocess.run(["git", "add", "--", *rels], cwd=repo, check=True, env=env)
    staged = subprocess.run(
        ["git", "diff", "--cached", "--quiet"],
        cwd=repo,
        env=env,
    )
    if staged.returncode == 0:
        return
    subprocess.run(["git", "commit", "-m", message], cwd=repo, check=True, env=env)
    if push:
        subprocess.run(["git", "push", "origin", "HEAD"], cwd=repo, check=True, env=env)
