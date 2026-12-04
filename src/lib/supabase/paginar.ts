// O Supabase devolve no máximo 1000 linhas por consulta. Para somas e
// relatórios que podem passar disso, busca em páginas até acabar.

type Resposta<T> = PromiseLike<{ data: T[] | null; error: unknown }>

/**
 * `montar(de, ate)` deve devolver a consulta já filtrada e ORDENADA
 * (ordem estável, ex.: por id), com `.range(de, ate)` aplicado.
 */
export async function buscarTodos<T>(
  montar: (de: number, ate: number) => Resposta<T>,
  tamanho = 1000,
): Promise<T[]> {
  const todos: T[] = []
  for (let de = 0; ; de += tamanho) {
    const { data, error } = await montar(de, de + tamanho - 1)
    if (error) throw error
    const pagina = data || []
    todos.push(...pagina)
    if (pagina.length < tamanho) break
  }
  return todos
}
