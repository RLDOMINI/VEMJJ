import React from 'react'
import { supabase } from './API/SUPABASE'

export default function TestSupabase() {
  const handleTest = async () => {
    // Exemplo de dados do administrador principal
    const adminPrincipal = {
      id_adm_principal: 'admin_principal',
      senha_adm_princ: 'senha_supersegura'
    }

    // Exemplo de dados do aluno
    const aluno = {
      id: 'matricula123',
      foto: 'https://exemplo.com/foto.jpg',
      Senha_Aluno: 'senha_aluno',
      Nome_Completo: 'Aluno Exemplo',
      Genero: 'Masculino',
      Plano_de_S: 'Plano Saúde X',
      Telefone_Princip: '11999999999',
      Telefone_Contato: '11888888888',
      Contato_Emerg: 'Contato Emergência',
      Dt_Nasc: '2000-01-01',
      Tipo_Sanguineo: 'O+'
    }

    // Salvar administrador principal
    const { error: adminError } = await supabase
      .from('administradores')
      .insert([adminPrincipal])

    // Salvar aluno
    const { error: alunoError } = await supabase
      .from('alunos')
      .insert([aluno])

    if (!adminError && !alunoError) {
      alert('Conexão e inserção bem-sucedidas!')
    } else {
      alert('Erro ao inserir dados: ' + (adminError?.message || alunoError?.message))
    }
  }

  return (
    <div>
      <button onClick={handleTest}>Testar conexão e inserir dados no Supabase</button>
    </div>
  )
}