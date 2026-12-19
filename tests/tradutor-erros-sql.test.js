import { describe, expect, it } from 'vitest'
import { traduzirErroSql } from '../src/logic/tradutor-erros-sql.js'

describe('Tradutor de erros SQL em português', () => {
  it('traduz erros de tabela, coluna e sintaxe preservando trecho provável e mensagem original', () => {
    const erroTabela = traduzirErroSql('no such table: pessoas')
    expect(erroTabela.titulo).toBe('Tabela não encontrada')
    expect(erroTabela.trechoProvavel).toBe('pessoas')
    expect(erroTabela.detalheOriginal).toBe('no such table: pessoas')

    const erroColuna = traduzirErroSql('no such column: altura')
    expect(erroColuna.titulo).toBe('Coluna não encontrada')
    expect(erroColuna.trechoProvavel).toBe('altura')
    expect(erroColuna.detalheOriginal).toBe('no such column: altura')

    const erroSintaxe = traduzirErroSql('near "FORM": syntax error')
    expect(erroSintaxe.titulo).toBe('Erro de escrita no comando')
    expect(erroSintaxe.trechoProvavel).toBe('FORM')
    expect(erroSintaxe.detalheOriginal).toBe('near "FORM": syntax error')
  })

  it('exibe orientação geral em português para erros desconhecidos mantendo a mensagem original', () => {
    const desconhecido = traduzirErroSql('SQLITE_SOMETHING_UNEXPECTED')
    expect(desconhecido.titulo).toBe('Não foi possível executar o comando')
    expect(desconhecido.explicacao.length).toBeGreaterThan(10)
    expect(desconhecido.detalheOriginal).toBe('SQLITE_SOMETHING_UNEXPECTED')
  })
})
