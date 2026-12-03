import { Fragment, useState } from "react";
import { screens } from "../data/screens";
import { motion } from "motion/react";
import {
  ClipboardList,
  Files,
  ChartNoAxesCombined,
  Check,
  ShieldCheck,
  Database,
  Monitor,
  Server,
  Play,
  RotateCcw,
  ChevronRight,
  Download,
  GitBranch,
  ExternalLink,
} from "lucide-react";
import {
  problems,
  journey,
  features,
  architecture,
  methodology,
  challenges,
  results,
  future,
} from "../data/content";
import { DemoTag } from "../components/Visuals";
export function Scene({ index, step, setStep, resetKey, next, introPhase=4, skipIntro }) {
  const selected = index === 4 ? step : index === 5 ? Math.min(step, 2) : step;
  const select = setStep;
  if(index===0)return <div className="hero rotunda-opening" data-phase={introPhase}>
    <div className="rotunda-title">
      <img src="./logo.png" alt="Logo original WebKore"/>
      <h1>WEBKORE</h1><i aria-hidden="true"/>
      <p>GERENCIAMENTO · TREINO · EVOLUÇÃO</p>
      <button className="rotunda-start" disabled={introPhase<3} onClick={next}><Play size={16} fill="currentColor"/> Iniciar apresentação</button>
      <div className="opening-authors">Felipe Devequi <i/> Arthur Sousa Santos</div>
    </div>
    {introPhase<4 && <button className="rotunda-skip" onClick={skipIntro}>Pular abertura</button>}
  </div>;
  if(index===9)return <div className="hero cinematic-hero closing hero-closing">
    <div className="cinematic-copy"><div className="cinematic-identity"><motion.img layoutId="webkore-identity" transition={{duration:.35}} src="./logo.png" alt="Logo original WebKore"/><span>DO REGISTRO À COMPREENSÃO</span></div>
    <h1>WEB<span>KORE</span></h1><div className="cinematic-rule"/><h2>Transformando registros<br/><span>em evolução.</span></h2><a className="closing-link" href="https://webkore-dun.vercel.app/" target="_blank" rel="noreferrer">Acessar o WebKore <ExternalLink size={18}/></a><p className="cinematic-description">Obrigado. Vamos às perguntas.</p></div>
    <div className="cinematic-credits"><span>TRABALHO DE CONCLUSÃO DE CURSO</span><p>Felipe Devequi <i/> Arthur Sousa Santos</p></div>
  </div>;
  if (index === 1)
    return <div className="museum-content museum-problem">
      <p className="problem-context">Sem um histórico centralizado, informações de treinos e avaliações podem ficar dispersas, dificultando uma visão contínua do desempenho dos atletas.</p>
      <div className="problem-panels">
        {problems.map(problem=>{
          const Icon=problem.icon==='files'?Files:ChartNoAxesCombined;
          return <article className="problem-panel" key={problem.title}>
            <Icon size={22} aria-hidden="true"/>
            <div><h3>{problem.title}</h3><p>{problem.text}</p></div>
          </article>;
        })}
      </div>
      <p className="problem-conclusion">A necessidade: transformar registros isolados em acompanhamento contínuo.</p>
    </div>;
  if (index === 2)
    return <div className="museum-content museum-solution">
      <p className="solution-context">O WebKore reúne treinos, avaliações e histórico de desempenho em uma única plataforma, conectando treinadores e atletas.</p>
      <div className="solution-benefits">
        <article><ClipboardList aria-hidden="true"/><h3>Registro centralizado</h3><p>Treinos, presenças e avaliações organizados por equipe.</p></article>
        <article><ChartNoAxesCombined aria-hidden="true"/><h3>Evolução acompanhada</h3><p>Históricos e indicadores organizam o acompanhamento ao longo dos treinos.</p></article>
      </div>
      <section className="solution-profiles" aria-labelledby="solution-profiles-title">
        <h3 id="solution-profiles-title">Dois perfis conectados</h3>
        <dl><div><dt>Treinador</dt><dd>Organiza equipes, registra treinos e avalia atletas.</dd></div>
          <div><dt>Atleta</dt><dd>Consulta avaliações e acompanha seu histórico.</dd></div></dl>
      </section>
    </div>;
  if (index === 3)
    return (
      <div className="journey-layout">
        <div
          className="journey-steps"
          role="tablist"
          aria-label="Etapas da jornada"
        >
          {journey.map((s, i) => (
            <button
              role="tab"
              aria-selected={step === i}
              key={s.name}
              className={step === i ? "active" : step > i ? "complete" : ""}
              onClick={() => setStep(i)}
            >
              <span>
                {step > i ? (
                  <Check size={16} />
                ) : (
                  String(i + 1).padStart(2, "0")
                )}
              </span>
              {s.name}
            </button>
          ))}
        </div>
        <div className="journey-main">
          <div className="journey-copy">
            <span className="eyebrow">
              {journey[step].role} · ETAPA {step + 1} DE 5
            </span>
            <h3>{journey[step].title}</h3>
            <p>{journey[step].text}</p>
            <span className="journey-role">{journey[step].role === "ATLETA" ? "Ação do atleta" : "Ação do treinador"}</span>
            <button
              className="primary"
              onClick={() => (step < 4 ? setStep(step + 1) : next())}
            >
              {journey[step].action}
              <ChevronRight size={18} />
            </button>
            <div className="inline-controls">
              <button disabled={step === 0} onClick={() => setStep(step - 1)}>
                Etapa anterior
              </button>
              <button aria-label="Reiniciar jornada" onClick={() => setStep(0)}>
                <RotateCcw size={15} />
              </button>
            </div>
            <small>Dados fictícios · demonstração local sem acesso à API</small>
          </div>
          <motion.div
            initial={{ opacity: 0.5, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="demo-wrap"
          >
            <ProductCapture name={['entrada','solicitacao','treinos','avaliacao','evolucao'][step]} label={journey[step].name} />
            <div className="demo-progress-state" role="status">{['Solicitação enviada · Pendente','Vínculo aprovado pelo treinador','Treino misto registrado · Presença confirmada','Avaliação registrada · Média ilustrativa 8,0','Histórico atualizado · Notas ilustrativas: 6,0 → 7,0 → 8,0'][step]}</div>
          </motion.div>
        </div>
      </div>
    );
  if (index === 4)
    return <div className="differentiators">{features.map((f,i)=><article key={f.name}><span>{String(i+1).padStart(2,"0")}</span><h3>{f.name}</h3><p>{f.text}</p></article>)}</div>;
  if (index === 5)
    return <div className="architecture-layout"><div className="request-box architecture-explainer"><span className="eyebrow">DA INTERAÇÃO À INFORMAÇÃO</span><div className="architecture-flowline">{architecture.map((a,i)=><div key={a.name}><b>0{i+1}</b><strong>{a.name}</strong><p>{a.text}</p><small>{a.tech}</small></div>)}</div><p className="architecture-summary">Interface → Processamento → Armazenamento</p></div></div>;
  if (index === 6)
    return <div className="security-redesign"><div className="security-flow">{['Login','Token de sessão','Requisição','Validação no servidor','Acesso autorizado'].map((label,i)=><Fragment key={label}>{i>0&&<i>→</i>}<span>{label}</span></Fragment>)}</div><div className="security-columns"><article><ShieldCheck/><h3>Identidade</h3><p>O JWT é enviado como Bearer; a API valida a sessão e pode restaurá-la em /auth/me.</p></article><article><ClipboardList/><h3>Permissão</h3><p>Treinadores gerenciam equipes próprias. Atletas consultam dados das equipes após a aprovação.</p></article><article><Database/><h3>Proteção</h3><p>A API limita equipes e registros conforme conta e perfil autenticados. Ocultar um botão não substitui a checagem no servidor.</p></article></div><p className="security-footnote">Exemplos: aprovação de vínculos, registros associados à equipe e critérios próprios para perfis de linha e goleiro no futsal.</p></div>;
  if (index === 7)
    return <div className="results-layout"><div className="delivered"><span className="badge">SISTEMA FUNCIONAL</span><h3>Da proposta ao uso demonstrável.</h3><ul>{results.map(r=><li key={r}><Check size={20}/>{r}</li>)}</ul><p className="limitations">Funcionalidades verificadas no código; não representam métricas de impacto esportivo.</p></div><div className="validation-summary"><span className="eyebrow">VALIDAÇÃO</span><h3>Regras testáveis</h3><p>O sistema possui testes automatizados e de integração para sessões, permissões, avaliações e exportação. Nesta apresentação, as demonstrações usam dados fictícios.</p><span className="eyebrow">LIMITES DO RECORTE</span><p>O produto depende da API e do banco. A apresentação local não executa operações no ambiente de produção.</p></div></div>;
  if (index === 8)
    return <div className="roadmap-redesign"><span className="eyebrow">POSSIBILIDADES FUTURAS · SEM PRAZO ASSUMIDO</span>{future.map(([title,text],i)=><article key={title}><b>0{i+1}</b><h3>{title}</h3><p>{text}</p></article>)}</div>;
  return null;
}

function ProductCapture({name,label}) {
 return <motion.div layoutId="connected-records" transition={{duration:.3}} className={`real-product capture-${name}`}><div className="browser-chrome"><span/><span/><span/><p>WebKore / {label}</p><small>DEMONSTRAÇÃO</small></div><motion.img key={name} initial={{opacity:.5,y:6}} animate={{opacity:1,y:0}} transition={{duration:.2}} src={screens[name]} alt={`Tela real do WebKore: ${label}, com dados fictícios`} /><div className="capture-foot">Captura do sistema local · dados fictícios · sem acesso ao banco</div></motion.div>;
}
