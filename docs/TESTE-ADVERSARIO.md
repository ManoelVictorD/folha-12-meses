# Teste adversário

Entradas hostis exercitadas: CSV com mês fora do período dez/2025 a
nov/2026, mês repetido, fonte desconhecida, valor inválido, formato
errado e excesso de tamanho; JSON inválido, fora do schema, meses fora
de ordem e acima do teto; valores acima dos limites de centavos e bp;
texto arbitrário no fuzz nunca lança nem gera total incoerente.
Renderer não confiável: main revalida com Zod.
