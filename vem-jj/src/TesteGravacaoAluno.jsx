import React from 'react'
import { supabase } from './API/SUPABASE'

export default function TesteGravacaoAluno() {
  const handleTest = async () => {
    // Exemplo de dados do aluno
    const aluno = {
      id: 'matricula_teste_001',
      foto: 'https://exemplo.com/foto.jpg',
      Senha_Aluno: 'senha_teste',
      Nome_Completo: 'Aluno Teste',
      Genero: 'Outro',
      Plano_de_S: 'Plano Teste',
      Telefone_Princip: '11999999999',
      Telefone_Contato: '11888888888',
      Contato_Emerg: 'Contato Emergência',
      Dt_Nasc: '2001-01-01',
      Tipo_Sanguineo: 'A+'
    }

    const { error } = await supabase
      .from('estudantes')
      .insert([aluno])

    if (!error) {
      alert('Aluno gravado com sucesso no Supabase!')
    } else {
      alert('Erro ao gravar aluno: ' + error.message)
    }
  }

  return (
    <div>
      <button onClick={handleTest}>Testar gravação de aluno no Supabase</button>
    </div>
  )
}