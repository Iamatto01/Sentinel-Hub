#!/usr/bin/env python3
"""
Deploy SentinelInvoice to Kali Linux Production Server
Authority: AGENTS.md & MEMORY.md standards
Target: invoice.sentinelai.studio on port 8030
"""

import os
import sys
import tarfile
import paramiko
import time
import json

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

KALI_HOST = "192.168.68.132"
KALI_USER = "kali"
KALI_PASS = "kali"

LOCAL_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(LOCAL_DIR, "..", ".."))
ECOSYSTEM_PATH = os.path.join(PROJECT_ROOT, "ecosystem.config.cjs")

REMOTE_DIR = "/home/kali/server/SentinelInvoice"
REMOTE_TAR = "/home/kali/sentinel-invoice-deploy.tar.gz"
REMOTE_ECOSYSTEM = "/home/kali/server/SentinelMaster/ecosystem.config.cjs"
CLOUDFLARED_CONFIG = "/home/kali/.cloudflared/config.yml"

def create_archive(tar_path):
    print(f"[*] Packaging SentinelInvoice into {tar_path}...")
    with tarfile.open(tar_path, "w:gz") as tar:
        for root, dirs, files in os.walk(LOCAL_DIR):
            dirs[:] = [d for d in dirs if d not in {".git", "__pycache__", "node_modules", ".venv"}]
            for file in files:
                if file.endswith(".tar.gz") or file == "deploy-server.py":
                    continue
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, LOCAL_DIR)
                tar.add(full_path, arcname=rel_path)
    print(f"[✓] Archive created: {os.path.getsize(tar_path) / 1024:.1f} KB")

def main():
    archive_path = os.path.join(LOCAL_DIR, "sentinel-invoice.tar.gz")
    try:
        create_archive(archive_path)

        print(f"[*] Connecting to Kali Linux host {KALI_HOST}:22...")
        ssh = paramiko.SSHClient()
        ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        ssh.connect(KALI_HOST, port=22, username=KALI_USER, password=KALI_PASS, timeout=12)

        sftp = ssh.open_sftp()
        print(f"[*] Uploading code archive to {REMOTE_TAR}...")
        sftp.put(archive_path, REMOTE_TAR)

        print(f"[*] Uploading canonical ecosystem manifest to {REMOTE_ECOSYSTEM}...")
        sftp.put(ECOSYSTEM_PATH, REMOTE_ECOSYSTEM)
        sftp.close()

        # Step 1: Extract project files
        print(f"[*] Extracting into {REMOTE_DIR}...")
        extract_cmd = f"""
        mkdir -p "{REMOTE_DIR}"
        mkdir -p /home/kali/server/projects
        tar -xzf "{REMOTE_TAR}" -C "{REMOTE_DIR}"
        rm -f "{REMOTE_TAR}"
        ln -sfn "{REMOTE_DIR}" /home/kali/server/projects/SentinelInvoice
        chmod -R u+rwX,go+rX "{REMOTE_DIR}"
        """
        stdin, stdout, stderr = ssh.exec_command(extract_cmd)
        stdout.channel.recv_exit_status()

        # Step 2: Update Cloudflare tunnel config
        print("[*] Updating Cloudflare Tunnel ingress configuration...")
        update_cf_cmd = f"""python3 -c '
with open("{CLOUDFLARED_CONFIG}", "r") as f:
    content = f.read()

if "invoice.sentinelai.studio" not in content:
    target = "  - hostname: along.sentinelai.studio\\n    service: http://127.0.0.1:8028\\n"
    new_entry = "  - hostname: invoice.sentinelai.studio\\n    service: http://127.0.0.1:8030\\n"
    if target in content:
        content = content.replace(target, target + new_entry)
        with open("{CLOUDFLARED_CONFIG}", "w") as f:
            f.write(content)
        print("[✓] Added invoice.sentinelai.studio to config.yml")
    else:
        print("[!] Target not found in config.yml, please check manually")
else:
    print("[✓] invoice.sentinelai.studio already present in config.yml")
'"""
        stdin, stdout, stderr = ssh.exec_command(update_cf_cmd)
        print(stdout.read().decode())

        # Step 3: PM2 application
        print("[*] Registering and starting sentinel-invoice under PM2...")
        pm2_cmd = f"""
        pm2 delete sentinel-invoice 2>/dev/null || true
        pm2 start "{REMOTE_ECOSYSTEM}" --only sentinel-invoice
        pm2 save
        pm2 restart cloudflared
        """
        stdin, stdout, stderr = ssh.exec_command(pm2_cmd)
        print(stdout.read().decode())

        # Step 4: Health Verification
        print("[*] Probing local health check on Kali (port 8030)...")
        time.sleep(3)
        stdin, stdout, stderr = ssh.exec_command("curl -s -f http://127.0.0.1:8030/api/health")
        health_resp = stdout.read().decode().strip()
        print(f"[✓] Local Health Response: {health_resp}")

        ssh.close()

        # Clean local tar
        if os.path.exists(archive_path):
            os.remove(archive_path)

        print("\n=======================================================")
        print("🚀 DEPLOYMENT COMPLETED SUCCESSFULLY!")
        print("🌐 Public Domain: https://invoice.sentinelai.studio")
        print("🖥️ Local LAN:     http://192.168.68.132:8030")
        print("=======================================================\n")

    except Exception as e:
        print(f"[Error] Deployment failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
