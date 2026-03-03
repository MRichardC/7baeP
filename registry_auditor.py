#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Bot de Auditoria do Registro do Windows
Monitora e restaura mudanças não autorizadas no registro
"""

import winreg
import win32api
import win32con
import win32security
import os
import json
import hashlib
import time
import logging
from datetime import datetime
from typing import Dict, List, Tuple, Optional
import psutil
import schedule
from colorama import init, Fore, Style

# Inicializar colorama para cores no terminal
init(autoreset=True)

class RegistryAuditor:
    """Classe principal para auditoria do registro do Windows"""
    
    def __init__(self, config_file: str = "audit_config.json"):
        self.config_file = config_file
        self.backup_dir = "registry_backups"
        self.log_file = "audit_log.txt"
        self.monitored_keys = []
        self.backup_data = {}
        
        # Configurar logging
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(levelname)s - %(message)s',
            handlers=[
                logging.FileHandler(self.log_file, encoding='utf-8'),
                logging.StreamHandler()
            ]
        )
        self.logger = logging.getLogger(__name__)
        
        # Criar diretório de backup se não existir
        if not os.path.exists(self.backup_dir):
            os.makedirs(self.backup_dir)
        
        self.load_config()
        self.create_initial_backup()
    
    def load_config(self):
        """Carrega configuração de chaves monitoradas"""
        default_config = {
            "monitored_keys": [
                {
                    "name": "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run",
                    "description": "Programas de inicialização automática"
                },
                {
                    "name": "HKEY_CURRENT_USER\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Run",
                    "description": "Programas de inicialização do usuário"
                },
                {
                    "name": "HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Services",
                    "description": "Serviços do sistema"
                },
                {
                    "name": "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon",
                    "description": "Configurações de login"
                }
            ],
            "scan_interval_minutes": 5,
            "auto_restore": True,
            "alert_on_changes": True
        }
        
        try:
            if os.path.exists(self.config_file):
                with open(self.config_file, 'r', encoding='utf-8') as f:
                    config = json.load(f)
                    self.monitored_keys = config.get("monitored_keys", default_config["monitored_keys"])
            else:
                with open(self.config_file, 'w', encoding='utf-8') as f:
                    json.dump(default_config, f, indent=4, ensure_ascii=False)
                self.monitored_keys = default_config["monitored_keys"]
                
        except Exception as e:
            self.logger.error(f"Erro ao carregar configuração: {e}")
            self.monitored_keys = default_config["monitored_keys"]
    
    def get_registry_key(self, key_path: str) -> Optional[winreg.HKEYType]:
        """Abre uma chave do registro"""
        try:
            if key_path.startswith("HKEY_LOCAL_MACHINE"):
                return winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, key_path[18:], 0, winreg.KEY_READ)
            elif key_path.startswith("HKEY_CURRENT_USER"):
                return winreg.OpenKey(winreg.HKEY_CURRENT_USER, key_path[17:], 0, winreg.KEY_READ)
            elif key_path.startswith("HKEY_CLASSES_ROOT"):
                return winreg.OpenKey(winreg.HKEY_CLASSES_ROOT, key_path[18:], 0, winreg.KEY_READ)
            elif key_path.startswith("HKEY_USERS"):
                return winreg.OpenKey(winreg.HKEY_USERS, key_path[10:], 0, winreg.KEY_READ)
        except Exception as e:
            self.logger.error(f"Erro ao abrir chave {key_path}: {e}")
        return None
    
    def get_registry_value_hash(self, key_path: str) -> str:
        """Gera hash dos valores de uma chave do registro"""
        try:
            key = self.get_registry_key(key_path)
            if not key:
                return ""
            
            values = {}
            i = 0
            while True:
                try:
                    name, value, type_ = winreg.EnumValue(key, i)
                    values[name] = str(value)
                    i += 1
                except WindowsError:
                    break
            
            # Gerar hash dos valores
            content = json.dumps(values, sort_keys=True)
            return hashlib.sha256(content.encode()).hexdigest()
            
        except Exception as e:
            self.logger.error(f"Erro ao gerar hash para {key_path}: {e}")
            return ""
    
    def create_initial_backup(self):
        """Cria backup inicial das chaves monitoradas"""
        self.logger.info("Criando backup inicial das chaves do registro...")
        
        for key_info in self.monitored_keys:
            key_path = key_info["name"]
            hash_value = self.get_registry_value_hash(key_path)
            
            if hash_value:
                self.backup_data[key_path] = {
                    "hash": hash_value,
                    "timestamp": datetime.now().isoformat(),
                    "description": key_info["description"]
                }
        
        # Salvar backup
        backup_file = os.path.join(self.backup_dir, f"backup_{int(time.time())}.json")
        with open(backup_file, 'w', encoding='utf-8') as f:
            json.dump(self.backup_data, f, indent=4, ensure_ascii=False)
        
        self.logger.info(f"Backup inicial salvo em: {backup_file}")
    
    def scan_registry_changes(self) -> List[Dict]:
        """Escaneia mudanças no registro"""
        changes = []
        
        for key_info in self.monitored_keys:
            key_path = key_info["name"]
            current_hash = self.get_registry_value_hash(key_path)
            
            if key_path in self.backup_data:
                original_hash = self.backup_data[key_path]["hash"]
                
                if current_hash != original_hash:
                    change_info = {
                        "key_path": key_path,
                        "description": key_info["description"],
                        "original_hash": original_hash,
                        "current_hash": current_hash,
                        "timestamp": datetime.now().isoformat(),
                        "severity": "HIGH"
                    }
                    changes.append(change_info)
                    
                    self.logger.warning(f"Mudança detectada em: {key_path}")
                    print(f"{Fore.RED}[ALERTA] Mudança detectada em: {key_path}{Style.RESET_ALL}")
        
        return changes
    
    def restore_registry_key(self, key_path: str) -> bool:
        """Restaura uma chave do registro (implementação básica)"""
        try:
            self.logger.info(f"Tentando restaurar: {key_path}")
            print(f"{Fore.YELLOW}[RESTAURAÇÃO] Tentando restaurar: {key_path}{Style.RESET_ALL}")
            
            # Aqui você implementaria a lógica de restauração específica
            # Por segurança, apenas logamos a tentativa
            
            return True
        except Exception as e:
            self.logger.error(f"Erro ao restaurar {key_path}: {e}")
            return False
    
    def run_audit_cycle(self):
        """Executa um ciclo completo de auditoria"""
        print(f"\n{Fore.CYAN}=== CICLO DE AUDITORIA - {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} ==={Style.RESET_ALL}")
        
        changes = self.scan_registry_changes()
        
        if changes:
            print(f"{Fore.RED}Encontradas {len(changes)} mudanças não autorizadas!{Style.RESET_ALL}")
            
            for change in changes:
                print(f"{Fore.RED}• {change['key_path']} - {change['description']}{Style.RESET_ALL}")
                
                # Tentar restaurar se configurado
                if self.config.get("auto_restore", True):
                    self.restore_registry_key(change['key_path'])
        else:
            print(f"{Fore.GREEN}✓ Nenhuma mudança detectada{Style.RESET_ALL}")
    
    def start_monitoring(self):
        """Inicia o monitoramento contínuo"""
        print(f"{Fore.GREEN}Iniciando monitoramento do registro...{Style.RESET_ALL}")
        print(f"Chaves monitoradas: {len(self.monitored_keys)}")
        
        # Executar auditoria imediata
        self.run_audit_cycle()
        
        # Agendar execução periódica
        interval = self.config.get("scan_interval_minutes", 5)
        schedule.every(interval).minutes.do(self.run_audit_cycle)
        
        print(f"Monitoramento ativo - verificando a cada {interval} minutos")
        print("Pressione Ctrl+C para parar")
        
        try:
            while True:
                schedule.run_pending()
                time.sleep(1)
        except KeyboardInterrupt:
            print(f"\n{Fore.YELLOW}Monitoramento interrompido pelo usuário{Style.RESET_ALL}")

def main():
    """Função principal"""
    print(f"{Fore.CYAN}=== BOT DE AUDITORIA DO REGISTRO WINDOWS ==={Style.RESET_ALL}")
    
    auditor = RegistryAuditor()
    auditor.start_monitoring()

if __name__ == "__main__":
    main() 