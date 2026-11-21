import React from "react";

export class Boundary extends React.Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <div className="fallback">
        <h3>Visualização indisponível</h3>
        <p>
          {this.props.description ||
            "Reinicie esta experiência pelo botão superior ou continue usando a navegação."}
        </p>
        <button onClick={() => this.setState({ error: false })}>
          Tentar novamente
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}

export function DemoTag() {
  return <span className="demo-tag">Dados demonstrativos · simulação local</span>;
}
