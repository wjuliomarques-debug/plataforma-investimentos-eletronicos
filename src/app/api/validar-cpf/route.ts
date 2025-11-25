import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { cpf } = await request.json()

    if (!cpf || cpf.length !== 11) {
      return NextResponse.json(
        { valid: false, message: "CPF inválido" },
        { status: 400 }
      )
    }

    // Validação algorítmica do CPF
    if (!validarCPF(cpf)) {
      return NextResponse.json(
        { valid: false, message: "CPF com dígitos verificadores inválidos" },
        { status: 400 }
      )
    }

    // Aqui você pode integrar com APIs reais da Receita Federal
    // Exemplos de APIs públicas (algumas podem requerer autenticação):
    // 1. ReceitaWS (gratuita, mas com limitações)
    // 2. BrasilAPI
    // 3. APIs comerciais como Serpro, etc.

    try {
      // Tentativa com ReceitaWS (API pública gratuita)
      const response = await fetch(`https://www.receitaws.com.br/v1/cpf/${cpf}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      })

      if (response.ok) {
        const data = await response.json()
        
        if (data.status === "OK") {
          return NextResponse.json({
            valid: true,
            message: "CPF válido e encontrado na Receita Federal",
            dados: {
              nome: data.nome,
              situacao: data.situacao,
              data_nascimento: data.data_nascimento
            }
          })
        } else {
          return NextResponse.json({
            valid: false,
            message: data.message || "CPF não encontrado na base da Receita Federal"
          })
        }
      }
    } catch (apiError) {
      console.error("Erro ao consultar API externa:", apiError)
    }

    // Fallback: Se a API externa falhar, retorna validação local
    return NextResponse.json({
      valid: true,
      message: "CPF válido (validação local - API externa indisponível)",
      dados: null
    })

  } catch (error) {
    console.error("Erro na validação do CPF:", error)
    return NextResponse.json(
      { valid: false, message: "Erro ao processar validação" },
      { status: 500 }
    )
  }
}

function validarCPF(cpf: string): boolean {
  cpf = cpf.replace(/\D/g, "")
  
  if (cpf.length !== 11) return false
  if (/^(\d)\1{10}$/.test(cpf)) return false

  let soma = 0
  for (let i = 0; i < 9; i++) {
    soma += parseInt(cpf.charAt(i)) * (10 - i)
  }
  let resto = 11 - (soma % 11)
  let digitoVerificador1 = resto >= 10 ? 0 : resto

  if (digitoVerificador1 !== parseInt(cpf.charAt(9))) return false

  soma = 0
  for (let i = 0; i < 10; i++) {
    soma += parseInt(cpf.charAt(i)) * (11 - i)
  }
  resto = 11 - (soma % 11)
  let digitoVerificador2 = resto >= 10 ? 0 : resto

  return digitoVerificador2 === parseInt(cpf.charAt(10))
}
