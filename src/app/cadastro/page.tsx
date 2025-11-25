"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react"

export default function CadastroPage() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [cpfValidation, setCpfValidation] = useState<{
    valid: boolean
    message: string
    data?: any
  } | null>(null)

  const [formData, setFormData] = useState({
    nome: "",
    cpf: "",
    endereco: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    estado: "",
    cep: "",
    email: "",
    telefone: ""
  })

  const formatCPF = (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})/, "$1-$2")
      .replace(/(-\d{2})\d+?$/, "$1")
  }

  const formatCEP = (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{5})(\d)/, "$1-$2")
      .replace(/(-\d{3})\d+?$/, "$1")
  }

  const formatTelefone = (value: string) => {
    return value
      .replace(/\D/g, "")
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d)/, "$1-$2")
      .replace(/(-\d{4})\d+?$/, "$1")
  }

  const validarCPF = (cpf: string) => {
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

  const buscarCPFReceitaFederal = async (cpf: string) => {
    setLoading(true)
    setCpfValidation(null)

    const cpfLimpo = cpf.replace(/\D/g, "")

    // Validação local primeiro
    if (!validarCPF(cpfLimpo)) {
      setCpfValidation({
        valid: false,
        message: "CPF inválido. Verifique os dígitos digitados."
      })
      setLoading(false)
      return
    }

    try {
      // Consulta à API da Receita Federal
      const response = await fetch("/api/validar-cpf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ cpf: cpfLimpo })
      })

      const data = await response.json()

      if (response.ok && data.valid) {
        setCpfValidation({
          valid: true,
          message: "CPF válido e encontrado na Receita Federal!",
          data: data.dados
        })
        
        // Preenche automaticamente o nome se retornado pela API
        if (data.dados?.nome) {
          setFormData(prev => ({ ...prev, nome: data.dados.nome }))
        }
      } else {
        setCpfValidation({
          valid: false,
          message: data.message || "CPF não encontrado na base da Receita Federal."
        })
      }
    } catch (error) {
      setCpfValidation({
        valid: false,
        message: "Erro ao consultar CPF. Tente novamente."
      })
    } finally {
      setLoading(false)
    }
  }

  const buscarCEP = async (cep: string) => {
    const cepLimpo = cep.replace(/\D/g, "")
    
    if (cepLimpo.length !== 8) return

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`)
      const data = await response.json()

      if (!data.erro) {
        setFormData(prev => ({
          ...prev,
          endereco: data.logradouro || "",
          bairro: data.bairro || "",
          cidade: data.localidade || "",
          estado: data.uf || ""
        }))
      }
    } catch (error) {
      console.error("Erro ao buscar CEP:", error)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    // Verificação defensiva para evitar erros
    if (!field || typeof field !== 'string') return
    if (value === undefined || value === null) value = ""

    let formattedValue = value

    if (field === "cpf") {
      formattedValue = formatCPF(value)
      setCpfValidation(null)
    } else if (field === "cep") {
      formattedValue = formatCEP(value)
      if (formattedValue.replace(/\D/g, "").length === 8) {
        buscarCEP(formattedValue)
      }
    } else if (field === "telefone") {
      formattedValue = formatTelefone(value)
    }

    setFormData(prev => ({ ...prev, [field]: formattedValue }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (step === 1) {
      if (!cpfValidation?.valid) {
        alert("Por favor, valide o CPF antes de continuar.")
        return
      }
      setStep(2)
    } else if (step === 2) {
      setStep(3)
    } else {
      // Enviar formulário
      console.log("Dados do formulário:", formData)
      alert("Cadastro realizado com sucesso!")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-center">Cadastro</CardTitle>
          <CardDescription className="text-center">
            Etapa {step} de 3
          </CardDescription>
          <div className="flex gap-2 mt-4">
            <div className={`h-2 flex-1 rounded-full ${step >= 1 ? "bg-blue-600" : "bg-gray-200"}`} />
            <div className={`h-2 flex-1 rounded-full ${step >= 2 ? "bg-blue-600" : "bg-gray-200"}`} />
            <div className={`h-2 flex-1 rounded-full ${step >= 3 ? "bg-blue-600" : "bg-gray-200"}`} />
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="cpf">CPF *</Label>
                  <div className="flex gap-2">
                    <Input
                      id="cpf"
                      name="cpf"
                      value={formData.cpf}
                      onChange={(e) => handleInputChange("cpf", e.target.value)}
                      placeholder="000.000.000-00"
                      maxLength={14}
                      required
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      onClick={() => buscarCPFReceitaFederal(formData.cpf)}
                      disabled={loading || formData.cpf.replace(/\D/g, "").length !== 11}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Validando...
                        </>
                      ) : (
                        "Validar"
                      )}
                    </Button>
                  </div>
                  
                  {cpfValidation && (
                    <Alert className={`mt-2 ${cpfValidation.valid ? "border-green-500 bg-green-50 dark:bg-green-950" : "border-red-500 bg-red-50 dark:bg-red-950"}`}>
                      {cpfValidation.valid ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-red-600" />
                      )}
                      <AlertDescription className={cpfValidation.valid ? "text-green-800 dark:text-green-200" : "text-red-800 dark:text-red-200"}>
                        {cpfValidation.message}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                <div>
                  <Label htmlFor="nome">Nome Completo *</Label>
                  <Input
                    id="nome"
                    name="nome"
                    value={formData.nome}
                    onChange={(e) => handleInputChange("nome", e.target.value)}
                    placeholder="Seu nome completo"
                    required
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="cep">CEP *</Label>
                  <Input
                    id="cep"
                    name="cep"
                    value={formData.cep}
                    onChange={(e) => handleInputChange("cep", e.target.value)}
                    placeholder="00000-000"
                    maxLength={9}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="endereco">Endereço *</Label>
                  <Input
                    id="endereco"
                    name="endereco"
                    value={formData.endereco}
                    onChange={(e) => handleInputChange("endereco", e.target.value)}
                    placeholder="Rua, Avenida..."
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="numero">Número *</Label>
                    <Input
                      id="numero"
                      name="numero"
                      value={formData.numero}
                      onChange={(e) => handleInputChange("numero", e.target.value)}
                      placeholder="123"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="complemento">Complemento</Label>
                    <Input
                      id="complemento"
                      name="complemento"
                      value={formData.complemento}
                      onChange={(e) => handleInputChange("complemento", e.target.value)}
                      placeholder="Apto, Bloco..."
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="bairro">Bairro *</Label>
                  <Input
                    id="bairro"
                    name="bairro"
                    value={formData.bairro}
                    onChange={(e) => handleInputChange("bairro", e.target.value)}
                    placeholder="Seu bairro"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="cidade">Cidade *</Label>
                    <Input
                      id="cidade"
                      name="cidade"
                      value={formData.cidade}
                      onChange={(e) => handleInputChange("cidade", e.target.value)}
                      placeholder="Sua cidade"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="estado">Estado *</Label>
                    <Input
                      id="estado"
                      name="estado"
                      value={formData.estado}
                      onChange={(e) => handleInputChange("estado", e.target.value)}
                      placeholder="UF"
                      maxLength={2}
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="email">E-mail *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    placeholder="seu@email.com"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="telefone">Telefone *</Label>
                  <Input
                    id="telefone"
                    name="telefone"
                    value={formData.telefone}
                    onChange={(e) => handleInputChange("telefone", e.target.value)}
                    placeholder="(00) 00000-0000"
                    maxLength={15}
                    required
                  />
                </div>
              </div>
            )}

            <div className="flex gap-4">
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  className="flex-1"
                >
                  Voltar
                </Button>
              )}
              <Button type="submit" className="flex-1">
                {step === 3 ? "Finalizar Cadastro" : "Próximo"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
