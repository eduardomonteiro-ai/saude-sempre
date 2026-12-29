"""Servidor local do Saúde Sempre.

Uso: python servidor.py [--sem-navegador] [--exemplo]
Só aceita conexões deste computador.
"""
import functools
import http.server
import pathlib
import socket
import sys
import webbrowser

PORTA = 5173
PASTA = pathlib.Path(__file__).resolve().parent
ENDERECO = f"http://localhost:{PORTA}/" + ("?exemplo" if "--exemplo" in sys.argv else "")


class SemCache(http.server.SimpleHTTPRequestHandler):
    """Impede o navegador de misturar arquivos de versões diferentes."""

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def ja_esta_no_ar():
    with socket.socket() as s:
        s.settimeout(1)
        return s.connect_ex(("127.0.0.1", PORTA)) == 0


def abrir_navegador():
    if "--sem-navegador" not in sys.argv:
        webbrowser.open(ENDERECO)


if __name__ == "__main__":
    if ja_esta_no_ar():
        print(f"O app já está no ar em {ENDERECO}")
        abrir_navegador()
        sys.exit()
    tratador = functools.partial(SemCache, directory=str(PASTA))
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORTA), tratador) as servidor:
        print(f"Saúde Sempre em {ENDERECO}")
        print("Deixe esta janela aberta enquanto usar o app. Para encerrar, feche-a.")
        abrir_navegador()
        try:
            servidor.serve_forever()
        except KeyboardInterrupt:
            pass
