import React, { useState, useEffect } from 'react';

export default function App() {
  // Estados de Controle de Tela e Autenticação
  const [tela, setTela] = useState('login'); 
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [erroAuth, setErroAuth] = useState('');
  const [inputUser, setInputUser] = useState('');
  const [inputPass, setInputPass] = useState('');

  // Estados do Inventário e Formulário
  const [itens, setItens] = useState([]);
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState('lista de compras');
  const [quantidade, setQuantidade] = useState(1);

  // Estados para o Controle de Edição de Itens
  const [idItemSendoEditado, setIdItemSendoEditado] = useState(null);
  const [novaQuantidadeInput, setNovaQuantidadeInput] = useState(1);

  // Estados para o Controle de Saída e Histórico Lateral
  const [historico, setHistorico] = useState([]);
  const [idItemSendoRetirado, setIdItemSendoRetirado] = useState(null);
  const [quantidadeSaidaInput, setQuantidadeSaidaInput] = useState(1);

  useEffect(() => {
    if (tela === 'dashboard') {
      buscarItens();
      buscarHistorico();
    }
  }, [tela]);

  // ==================== FUNÇÕES DE AUTENTICAÇÃO ====================
  const lidarComCadastro = (e) => {
    e.preventDefault(); 
    setErroAuth('');
    fetch('http://localhost:5001/cadastro', {
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: inputUser, senha: inputPass })
    }).then(async res => {
      if (!res.ok) throw new Error((await res.json()).error);
      alert('Cadastro realizado! Agora faça o seu login.'); 
      setTela('login'); 
      setInputPass('');
    }).catch(err => setErroAuth(err.message));
  };

  const lidarComLogin = (e) => {
    e.preventDefault(); 
    setErroAuth('');
    fetch('http://localhost:5001/login', {
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: inputUser, senha: inputPass })
    }).then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUsuarioLogado(data.usuario); 
      setTela('dashboard');
    }).catch(err => setErroAuth(err.message));
  };

  const fazerLogout = () => {
    setUsuarioLogado(null); 
    setInputUser(''); 
    setInputPass(''); 
    setTela('login');
  };

  // ==================== FUNÇÕES DO CRUD DE ITENS ====================
  const buscarItens = () => {
    fetch('http://localhost:5001/itens')
      .then(res => res.json())
      .then(data => setItens(data))
      .catch(err => console.error("Erro ao buscar itens:", err));
  };

  const adicionarItem = (e) => {
    e.preventDefault(); 
    if (!nome) return;
    fetch('http://localhost:5001/itens', {
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, tipo, quantidade })
    }).then(() => { 
      setQuantidade(1); 
      buscarItens(); 
    });
  };

  const iniciarEdicao = (item) => {
    setIdItemSendoEditado(item.id);
    setNovaQuantidadeInput(item.quantidade);
  };

  const salvarNovaQuantidade = (id) => {
    if (novaQuantidadeInput < 1) return;
    fetch(`http://localhost:5001/itens/${id}`, {
      method: 'PUT', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantidade: novaQuantidadeInput })
    }).then(() => { 
      setIdItemSendoEditado(null); 
      buscarItens(); 
    }).catch(err => console.error("Erro ao salvar quantidade:", err));
  };

  const deletarItem = (id) => {
    fetch(`http://localhost:5001/itens/${id}`, { method: 'DELETE' })
      .then(() => buscarItens());
  };

  // ==================== FUNÇÕES DE SAÍDA E HISTÓRICO ====================
  const buscarHistorico = () => {
    fetch('http://localhost:5001/historico')
      .then(res => res.json())
      .then(data => setHistorico(data))
      .catch(err => console.error("Erro ao buscar historico:", err));
  };

  const realizarSaidaItem = (id) => {
    if (quantidadeSaidaInput < 1) return;
    fetch(`http://localhost:5001/itens/${id}/saida`, {
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantidade_saida: quantidadeSaidaInput })
    }).then(async res => {
      if (!res.ok) { 
        const erro = await res.json();
        alert(erro.error); 
        return; 
      }
      setIdItemSendoRetirado(null);
      setQuantidadeSaidaInput(1);
      buscarItens();
    }).catch(err => console.error("Erro ao realizar saída:", err));
  };

  // ==================== RENDERIZAÇÃO DE INTERFACES ====================
  if (tela === 'login' || tela === 'cadastro') {
    return (
      <div style={styles.authContainer}>
        <div style={styles.authCard}>
          <h1 style={styles.authTitle}>SKILL<span style={styles.brandPurple}>FORGE</span></h1>
          <p style={styles.authSubtitle}>{tela === 'login' ? 'Acesse o Painel de Controle' : 'Crie sua Conta de Acesso'}</p>
          {erroAuth && <div style={styles.errorAlert}>⚠️ {erroAuth}</div>}
          <form onSubmit={tela === 'login' ? lidarComLogin : lidarComCadastro} style={styles.form}>
            <div style={styles.inputGroup}><label style={styles.label}>Usuário</label><input type="text" required placeholder="Usuário..." value={inputUser} onChange={(e) => setInputUser(e.target.value)} style={styles.input}/></div>
            <div style={styles.inputGroup}><label style={styles.label}>Senha</label><input type="password" required placeholder="Senha..." value={inputPass} onChange={(e) => setInputPass(e.target.value)} style={styles.input}/></div>
            <button type="submit" style={styles.button}>{tela === 'login' ? 'Entrar no Sistema' : 'Finalizar Cadastro'}</button>
          </form>
          <div style={styles.authFooter}>
            {tela === 'login' ? (<p>Não tem conta? <span style={styles.link} onClick={() => {setTela('cadastro');}}>Cadastre-se</span></p>) : (<p>Já tem conta? <span style={styles.link} onClick={() => {setTela('login');}}>Fazer Login</span></p>)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.brandTitle}>SKILL<span style={styles.brandPurple}>FORGE</span></h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={styles.projectSubtitle}>👤 {usuarioLogado}</div>
          <button onClick={fazerLogout} style={styles.logoutBtn}>Sair</button>
        </div>
      </header>

      <main style={styles.mainContent}>
        {/* Coluna Esquerda: Cadastro de Itens e o Inventário (Ocupa 2 frações do grid) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', gridColumn: 'span 2' }}>
          <section style={styles.card}>
            <h2 style={styles.cardTitle}>📥 Cadastrar Novo Item</h2>
            <form onSubmit={adicionarItem} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Nome do Item</label>
                <input type="text" placeholder="Ex: Arroz, Monitor..." value={nome} onChange={(e) => setNome(e.target.value)} style={styles.input}/>
              </div>
              <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ ...styles.inputGroup, flex: 2 }}>
                  <label style={styles.label}>Destino / Tipo</label>
                  <select value={tipo} onChange={(e) => setTipo(e.target.value)} style={styles.select}>
                    <option value="lista de compras">🛒 Lista de Compras</option>
                    <option value="lista de desejos">⭐ Lista de Desejos</option>
                  </select>
                </div>
                <div style={{ ...styles.inputGroup, flex: 1 }}>
                  <label style={styles.label}>Qtd.</label>
                  <input type="number" value={quantidade} onChange={(e) => setQuantidade(parseInt(e.target.value) || 1)} style={styles.input}/>
                </div>
              </div>
              <button type="submit" style={styles.button}>Adicionar ao Sistema</button>
            </form>
          </section>

          <section style={styles.card}>
            <h2 style={styles.cardTitle}>📊 Inventário de Itens</h2>
            <div style={styles.listContainer}>
              {itens.length === 0 ? (
                <p style={styles.emptyText}>Nenhum item cadastrado no momento.</p>
              ) : (
                itens.map(item => (
                  <div key={item.id} style={styles.listItem}>
                    <div style={styles.itemInfo}>
                      <span style={item.tipo === 'lista de desejos' ? styles.tagDesejo : styles.tagCompra}>{item.tipo === 'lista de desejos' ? 'DESEJO' : 'COMPRA'}</span>
                      <span style={styles.itemName}>{item.nome}</span>
                      
                      {/* Alterna dinamicamente entre Modo Visual, Modo Edição de Estoque ou Modo Saída de Item */}
                      {idItemSendoEditado === item.id ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <input type="number" min="1" style={styles.inputEditInline} value={novaQuantidadeInput} onChange={(e) => setNovaQuantidadeInput(parseInt(e.target.value) || 1)}/>
                          <button onClick={() => salvarNovaQuantidade(item.id)} style={styles.saveButton}>💾 Salvar</button>
                          <button onClick={() => setIdItemSendoEditado(null)} style={styles.cancelButton}>Cancelar</button>
                        </div>
                      ) : idItemSendoRetirado === item.id ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <input type="number" min="1" style={styles.inputEditInline} value={quantidadeSaidaInput} onChange={(e) => setQuantidadeSaidaInput(parseInt(e.target.value) || 1)}/>
                          <button onClick={() => realizarSaidaItem(item.id)} style={{...styles.saveButton, borderColor: '#fc8181', color: '#fc8181'}}>Confirmar Saída</button>
                          <button onClick={() => setIdItemSendoRetirado(null)} style={styles.cancelButton}>Cancelar</button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={styles.itemQtd}>x{item.quantidade}</span>
                          <button onClick={() => iniciarEdicao(item)} style={styles.editButton}>✏️ Editar</button>
                          <button onClick={() => { setIdItemSendoRetirado(item.id); setQuantidadeSaidaInput(1); }} style={{...styles.editButton, color: '#f6ad55'}}>📤 Dar Saída</button>
                        </div>
                      )}
                    </div>
                    {idItemSendoEditado !== item.id && idItemSendoRetirado !== item.id && (
                      <button >🗑️ Excluir</button>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Coluna Direita: Histórico de Saídas (Ocupa 1 fração do grid) */}
        <section style={{...styles.card, gridColumn: 'span 1'}}>
          <h2 style={styles.cardTitle}>📜 Histórico de Saídas</h2>
          <div style={{...styles.listContainer, maxHeight: '500px', overflowY: 'auto'}}>
            {historico.length === 0 ? (
              <p style={styles.emptyText}>Nenhuma movimentação registrada.</p>
            ) : (
              historico.map(h => (
                <div key={h.id} style={{...styles.listItem, padding: '12px', backgroundColor: '#13151a', flexDirection: 'column', alignItems: 'flex-start', gap: '5px'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', width: '100%'}}>
                    <span style={{fontWeight: 'bold', color: '#fff', fontSize: '14px'}}>{h.nome_item}</span>
                    <span style={{color: '#fc8181', fontWeight: 'bold', fontSize: '14px'}}>-{h.quantidade_retirada} un</span>
                  </div>
                  <span style={{fontSize: '11px', color: '#a0aec0'}}>🕒 {new Date(h.data_saida).toLocaleString('pt-BR')}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

// Estilos Visuais Preservados Completamente
const styles = {
  authContainer: { backgroundColor: '#0a0b0d', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: "'Segoe UI', sans-serif" },
  authCard: { backgroundColor: '#13151a', border: '1px solid #1f232b', borderRadius: '16px', padding: '40px', width: '100%', maxWidth: '360px', boxShadow: '0 12px 40px rgba(0,0,0,0.6)', textAlign: 'center' },
  authTitle: { fontSize: '28px', fontWeight: '800', color: '#00d2ff', margin: '0 0 5px 0' },
  authSubtitle: { color: '#a0aec0', fontSize: '14px', marginBottom: '25px' },
  errorAlert: { color: '#fc8181', fontSize: '13px', marginBottom: '20px' },
  authFooter: { marginTop: '25px', fontSize: '14px', color: '#a0aec0' },
  link: { color: '#00d2ff', cursor: 'pointer', fontWeight: '600', textDecoration: 'underline' },
  logoutBtn: { backgroundColor: '#1c1f26', border: '1px solid #2d3748', color: '#fff', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' },
  container: { backgroundColor: '#0a0b0d', color: '#e4e6eb', minHeight: '100vh', fontFamily: "'Segoe UI', sans-serif", paddingBottom: '40px' },
  header: { backgroundColor: '#13151a', borderBottom: '2px solid #1f232b', padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  brandTitle: { fontSize: '24px', fontWeight: '800', color: '#00d2ff', margin: 0 },
  brandPurple: { color: '#9d4edd' },
  projectSubtitle: { backgroundColor: '#1f232b', padding: '6px 14px', borderRadius: '20px', fontSize: '13px', color: '#a0aec0' },
  mainContent: { maxWidth: '1200px', margin: '40px auto 0 auto', padding: '0 20px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '30px' },
  card: { backgroundColor: '#13151a', borderRadius: '12px', border: '1px solid #1f232b', padding: '25px' },
  cardTitle: { fontSize: '18px', fontWeight: '600', marginBottom: '20px', color: '#fff', borderBottom: '1px solid #1f232b', paddingBottom: '10px' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left' },
  label: { fontSize: '11px', fontWeight: '700', color: '#a0aec0', textTransform: 'uppercase' },
  input: { backgroundColor: '#1c1f26', border: '1px solid #2d3748', borderRadius: '6px', padding: '12px', color: '#fff', fontSize: '14px', outline: 'none' },
  select: { backgroundColor: '#1c1f26', border: '1px solid #2d3748', borderRadius: '6px', padding: '12px', color: '#fff', fontSize: '14px', outline: 'none' },
  button: { background: 'linear-gradient(90deg, #00d2ff 0%, #9d4edd 100%)', color: '#fff', border: 'none', borderRadius: '6px', padding: '14px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  listContainer: { display: 'flex', flexDirection: 'column', gap: '12px' },
  listItem: { backgroundColor: '#1c1f26', borderRadius: '8px', padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #2d3748' },
  itemInfo: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' },
  itemName: { fontSize: '15px', color: '#fff' },
  itemQtd: { fontSize: '13px', color: '#00d2ff', backgroundColor: '#13151a', padding: '4px 10px', borderRadius: '4px', fontWeight: '600' },
  inputEditInline: { backgroundColor: '#13151a', border: '1px solid #00d2ff', borderRadius: '4px', padding: '4px 8px', color: '#fff', width: '60px', fontSize: '14px' },
  editButton: { backgroundColor: '#2d3748', border: 'none', color: '#00d2ff', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', fontSize: '13px' },
  saveButton: { backgroundColor: '#1c1f26', border: '1px solid #00d2ff', color: '#00d2ff', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', fontSize: '13px' },
  cancelButton: { backgroundColor: 'transparent', border: 'none', color: '#a0aec0', cursor: 'pointer', fontSize: '13px' },
  tagCompra: { fontSize: '10px', fontWeight: '700', padding: '4px 8px', borderRadius: '4px', backgroundColor: 'rgba(0, 210, 255, 0.15)', color: '#00d2ff' },
  tagDesejo: { fontSize: '10px', fontWeight: '700', padding: '4px 8px', borderRadius: '4px', backgroundColor: 'rgba(157, 78, 221, 0.15)', color: '#9d4edd' },
  deleteButton: { backgroundColor: 'transparent', border: '1px solid #fc8181', color: '#fc8181', borderRadius: '4px', padding: '6px 12px', cursor: 'pointer' },
  emptyText: { color: '#a0aec0', textAlign: 'center', fontSize: '14px', padding: '20px 0' }
};