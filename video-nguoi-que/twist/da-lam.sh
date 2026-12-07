#!/usr/bin/env bash
# Liệt kê mọi kịch bản đã có trên mọi nhánh claude/* (để phim mới không trùng đề tài).  bash da-lam.sh
cd "$(dirname "$0")"; git fetch -q origin 'refs/heads/claude/*:refs/remotes/origin/claude/*' 2>/dev/null || true
for b in $(git for-each-ref --format='%(refname:short)' refs/remotes/origin/claude) HEAD; do git ls-tree --name-only "$b" ../ 2>/dev/null | grep -E '/[0-9]+ - .*\.md$'; done | sed 's#.*/##' | sort -u
