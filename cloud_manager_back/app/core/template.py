from __future__ import annotations

from typing import Any, Dict, List, Optional
import os
import re
from datetime import datetime, timezone


def _repo_root_from_here() -> str:
    # app/core/template.py -> app/core -> app -> cloud_manager_back -> repo_root
    return os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))


def _default_template_dir() -> str:
    # Default to frontend public/templates for local dev.
    repo_root = _repo_root_from_here()
    return os.path.join(repo_root, 'cloud_manager_front', 'public', 'templates')


def _humanize_filename(filename: str) -> str:
    base = os.path.splitext(os.path.basename(filename))[0]
    base = base.replace('_', '-').replace('.', '-')
    base = re.sub(r'^(aws|azure|gcp|k8s|terraform|ansible)-', '', base, flags=re.IGNORECASE)
    parts = [p for p in base.split('-') if p]
    return ' '.join([p.upper() if p in {'ec2', 'sql', 'vm', 'vpc'} else p.capitalize() for p in parts]) or filename


def _file_times(path: str) -> tuple[Optional[str], Optional[str]]:
    try:
        mtime = os.path.getmtime(path)
        dt = datetime.fromtimestamp(mtime, tz=timezone.utc).isoformat()
        return dt, dt
    except Exception:
        return None, None


def _read_description(path: str) -> Optional[str]:
    # Best-effort: read top comment lines for yaml/tf/yml
    try:
        _, ext = os.path.splitext(path.lower())
        if ext not in {'.yml', '.yaml', '.tf'}:
            return None
        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
            lines = [next(f, '') for _ in range(12)]
        comments = []
        for line in lines:
            l = line.strip()
            if not l:
                continue
            if ext == '.tf' and l.startswith('//'):
                comments.append(l.lstrip('/').strip())
            elif l.startswith('#'):
                comments.append(l.lstrip('#').strip())
            else:
                break
        return ' '.join(comments)[:240] if comments else None
    except Exception:
        return None


class TemplateClient:
    def __init__(self, template_dir: Optional[str] = None) -> None:
        self.template_dir = template_dir or _default_template_dir()

    def _iter_files(self) -> List[str]:
        if not os.path.isdir(self.template_dir):
            return []
        files = []
        for name in os.listdir(self.template_dir):
            path = os.path.join(self.template_dir, name)
            if os.path.isfile(path):
                files.append(name)
        return sorted(files)

    async def get_cloud_templates(self) -> List[Dict[str, Any]]:
        results: List[Dict[str, Any]] = []
        for filename in self._iter_files():
            lower = filename.lower()
            if lower.startswith('aws-') or lower.startswith('azure-') or lower.startswith('gcp-'):
                platform = 'AWS' if lower.startswith('aws-') else 'Azure' if lower.startswith('azure-') else 'GCP'
                path = os.path.join(self.template_dir, filename)
                created_at, updated_at = _file_times(path)
                results.append(
                    {
                        'id': filename,
                        'filename': filename,
                        'name': _humanize_filename(filename),
                        'platform': platform,
                        'description': _read_description(path) or f'{platform} infrastructure template.',
                        'created_at': created_at,
                        'updated_at': updated_at,
                    }
                )
        return results

    async def get_kubernetes_templates(self) -> List[Dict[str, Any]]:
        results: List[Dict[str, Any]] = []
        for filename in self._iter_files():
            lower = filename.lower()
            if lower.startswith('k8s-'):
                path = os.path.join(self.template_dir, filename)
                created_at, updated_at = _file_times(path)
                results.append(
                    {
                        'id': filename,
                        'filename': filename,
                        'name': _humanize_filename(filename),
                        'k8s_version': '1.x',
                        'description': _read_description(path) or 'Kubernetes manifest template.',
                        'created_at': created_at,
                        'updated_at': updated_at,
                    }
                )
        return results

    async def get_custom_templates(self) -> List[Dict[str, Any]]:
        results: List[Dict[str, Any]] = []
        for filename in self._iter_files():
            lower = filename.lower()
            template_type = None
            if lower.startswith('terraform-') or lower.endswith('.tf'):
                template_type = 'Terraform'
            elif lower.startswith('ansible-'):
                template_type = 'Ansible Playbook'

            if template_type:
                path = os.path.join(self.template_dir, filename)
                created_at, updated_at = _file_times(path)
                results.append(
                    {
                        'id': filename,
                        'filename': filename,
                        'name': _humanize_filename(filename),
                        'template_type': template_type,
                        'description': _read_description(path) or f'{template_type} template.',
                        'created_at': created_at,
                        'updated_at': updated_at,
                    }
                )
        return results
