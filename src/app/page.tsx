import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6 p-4 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <h1 className="text-5xl font-bold text-center bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
        Sistema de Cadastro
      </h1>
      <p className="text-xl text-center text-gray-600 dark:text-gray-300 max-w-md">
        Faça seu cadastro completo com validação de CPF integrada à Receita Federal
      </p>
      
      <Link href="/cadastro">
        <Button size="lg" className="text-lg px-8 py-6">
          Iniciar Cadastro
        </Button>
      </Link>
    </div>
  )
}
