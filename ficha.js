/*
  AJUSTES POR EXERCÍCIO
  A ficha (treinos, fases, repetições, descanso, sessões) vem do treino.txt — o mesmo formato
  que você já usa no Python. Este arquivo só diz detalhes que o treino.txt não tem:

    passo  – quanto os botões − / + mudam a carga, e quanto o "↑ subir" sugere a mais (padrão: 1 kg)
    tipo   – "tempo" para exercícios em segundos (a faixa de reps da fase não se aplica)
    faixa  – [mín, máx] próprio, só quando o exercício não segue a fase
    isolado – true para exercícios isolados (uma articulação): a última série pode ir até a falha.
              O app mostra a etiqueta "falha na última". Compostos (sem a marca) param no alvo.

  Exercício que não aparece aqui usa o padrão. Use exatamente o nome do treino.txt.
*/
window.EXERCICIOS = {
  "Leg Press 45": { passo: 5 },
  "Panturrilha no Leg Horizontal": { passo: 5, isolado: true },
  "Panturrilha no Leg Press": { passo: 5 },
  "Cadeira Extensora": { passo: 2.5, isolado: true },
  "Cadeira Flexora": { passo: 2.5, isolado: true },
  "Cadeira Flexora Unilateral": { passo: 2.5, isolado: true },
  "Cadeira Abdutora": { passo: 2.5, isolado: true },
  "Cadeira Adutora": { passo: 2.5, isolado: true },
  "Supino Vertical Maquina": { passo: 2.5 },
  "Puxada Aberta no Pulley": { passo: 2.5 },
  "Puxada Supinada no Pulley": { passo: 2.5 },
  "Rosca Direta Polia Baixa": { passo: 2.5, isolado: true },
  "Triceps Barra Polia": { passo: 2.5, isolado: true },
  "Panturrilha Sentado Maquina": { passo: 2.5, isolado: true },
  "Remada Articulada Maquina": { passo: 2.5 },
  "Prancha Isometrica": { tipo: "tempo", faixa: [40, 40], passo: 5 },
  "Triceps Frances com Halter": { isolado: true },
  "Elevacao Lateral com Halteres": { isolado: true },
  "Abdominal Supra Solo": { isolado: true },
  "Abdominal Infra Solo": { isolado: true },
  "Elevacao Lateral Sentado com Halteres": { isolado: true },
  "Rosca Martelo com Halter": { isolado: true },
  "Abdominal Obliquo Solo": { isolado: true },
};
