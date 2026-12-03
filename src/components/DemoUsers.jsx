import { useRef, useState } from "react";
import "./DemoUsers.css";

const accounts = [
  ["Conta Atleta", "atleta01@demo.webkore.invalid", "d4dd7988125a816e5a2d8266e73c7568"],
  ["Conta Treinador", "treinador@demo.webkore.invalid", "8637e28b6c0a43f6bee0788f84fb46c7"],
];

export function DemoUsers() {
  const dialog = useRef(null);
  const [status, setStatus] = useState("");

  async function copy(input, label, account) {
    try {
      await navigator.clipboard.writeText(input.value);
      setStatus(`${label} da ${account} copiado.`);
    } catch {
      input.focus();
      input.select();
      setStatus("Texto selecionado. Use o comando de copiar do seu dispositivo.");
    }
  }

  return <>
    <button aria-haspopup="dialog" onClick={() => {
      setStatus("");
      dialog.current.showModal();
    }}>Usuários</button>
    <dialog ref={dialog} className="demo-users" aria-labelledby="demo-users-title">
      <header>
        <h2 id="demo-users-title">Usuários de demonstração</h2>
        <button onClick={() => dialog.current.close()}>Fechar</button>
      </header>
      {accounts.map(([account, email, password]) => (
        <section key={account}>
          <h3>{account}</h3>
          {[["E-mail", email], ["Senha", password]].map(([label, value]) => (
            <label key={label}>
              {label}
              <span>
                <input readOnly value={value} />
                <button type="button" aria-label={`Copiar ${label} da ${account}`}
                  onClick={event => copy(event.currentTarget.previousElementSibling, label, account)}>
                  Copiar
                </button>
              </span>
            </label>
          ))}
        </section>
      ))}
      <p role="status">{status}</p>
    </dialog>
  </>;
}
