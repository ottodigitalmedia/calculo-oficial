/**
 * Rotas indexáveis e endereços absolutos — insumo do sitemap (EP-013), do
 * `robots.txt` (EP-014) e dos dados estruturados.
 *
 * **Derivado, nunca escrito à mão.** As rotas de calculadora e de guia saem
 * dos respectivos registros. Uma lista paralela seria uma lista que envelhece:
 * publicaríamos uma calculadora e ela ficaria fora do sitemap, invisível para
 * o buscador, sem nada falhar.
 *
 * Busca orgânica é o único canal de aquisição do produto (`01-prd` §5), então
 * esse tipo de defeito silencioso é dos mais caros que existem aqui.
 */

import { CALCULADORAS } from './calculadoras'
import { GUIAS } from './guias'

/**
 * Origem pública do site.
 *
 * O padrão existe para o build local e para o teste não dependerem de
 * ambiente. Em produção a variável é definida (`13-deployment` §5).
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://calculoficial.com.br'
).replace(/\/$/, '')

export const NOME_DO_SITE = 'Cálculo Oficial'

/** Rota relativa para URL absoluta. `/` vira a origem, sem barra final. */
export function absoluto(rota: string): string {
  const caminho = rota.startsWith('/') ? rota : `/${rota}`
  return caminho === '/' ? SITE_URL : `${SITE_URL}${caminho}`
}

/**
 * O limite prático do título no resultado de busca.
 *
 * O Google corta por largura em pixels, não por caractere — 60 é a aproximação
 * usual, e é aproximação mesmo. Errar para menos custa espaço não usado; errar
 * para mais custa a frase cortada no meio.
 */
const LIMITE_DO_TITULO = 60

const SUFIXO = ` · ${NOME_DO_SITE}`

/**
 * O título da aba e do resultado de busca — **com a marca só quando ela couber**.
 *
 * ## O DEFEITO QUE ISTO CORRIGE, MEDIDO EM 27/08/2026
 *
 * O template de `layout.tsx` acrescentava `· Cálculo Oficial` a todo título,
 * sem olhar o comprimento. Varrendo as 121 páginas publicadas: **28 títulos
 * passavam de 60 caracteres** e chegavam ao Google cortados — um deles com 90.
 * O corte cai no fim, que é onde mora a parte que distingue a página:
 * *"IR na venda de imóvel: as isenções e os fatores que quase ninguém aplica"*
 * virava *"IR na venda de imóvel: as isenções e os fatores que…"*.
 *
 * ## POR QUE OMITIR A MARCA, E NÃO ENCURTAR O TÍTULO
 *
 * Dos 28, **26 cabem inteiros assim que o sufixo sai** — ele sozinho consome 18
 * dos 60 caracteres. Reescrever 26 títulos editoriais para acomodar uma
 * assinatura repetida seria deixar a ferramenta mandar no texto. Os dois que
 * ainda não cabiam ganharam `tituloSeo` próprio, na origem.
 *
 * A marca não se perde: segue no título de toda página com folga, no domínio
 * exibido acima do resultado e nos dados estruturados.
 *
 * Coberto por `tests/unit/seo.test.ts`, que reprova se um título voltar a
 * passar do limite — o defeito é invisível daqui, só aparece na busca.
 */
export function tituloDeBusca(titulo: string): string {
  return titulo.length + SUFIXO.length <= LIMITE_DO_TITULO ? `${titulo}${SUFIXO}` : titulo
}

/**
 * Rota indexável.
 *
 * `atualizadoEm` só existe quando há uma data real. As páginas sem revisão
 * datada não declaram nenhuma: informar ao buscador uma data de modificação
 * inventada — a data do build, por exemplo — faz o site alegar que tudo mudou
 * a cada deploy, e o buscador passa a ignorar o campo inteiro.
 */
export interface RotaIndexavel {
  readonly caminho: string
  readonly prioridade: number
  readonly atualizadoEm?: string
}

/** Institucionais e legais. `03-functional-spec` §5. */
const ROTAS_FIXAS: readonly RotaIndexavel[] = [
  { caminho: '/', prioridade: 1 },
  { caminho: '/guias', prioridade: 0.6 },
  { caminho: '/aviso-legal', prioridade: 0.3 },
  { caminho: '/privacidade', prioridade: 0.3 },
  { caminho: '/termos', prioridade: 0.3 },
  { caminho: '/cookies', prioridade: 0.3 },
  // Prioridade acima das demais institucionais: o relato de erro em cálculo é
  // o canal que sustenta a promessa de auditabilidade do produto.
  { caminho: '/contato', prioridade: 0.4 },
]

/**
 * Todas as rotas indexáveis do site.
 *
 * **Nenhuma com query string.** Rota com query recebe `noindex` (`06-api-spec`
 * §2.1) porque a query carrega salário e dados de contrato; colocá-la no
 * sitemap convidaria o buscador a indexar exatamente o que `RN-030` protege.
 */
export function rotasIndexaveis(): readonly RotaIndexavel[] {
  return [
    ...ROTAS_FIXAS,
    ...CALCULADORAS.map((c) => ({ caminho: `/calculadora/${c.slug}`, prioridade: 0.9 })),
    ...GUIAS.map((g) => ({
      caminho: `/guia/${g.slug}`,
      prioridade: 0.7,
      atualizadoEm: g.atualizadoEm,
    })),
  ]
}

/**
 * Imagem de compartilhamento (WhatsApp, LinkedIn, redes).
 *
 * O arquivo é `src/app/opengraph-image.png`, servido pelo Next na raiz. Ele
 * vale sozinho para as rotas que herdam o `openGraph` do layout; as páginas que
 * declaram o próprio `openGraph` (calculadora e guia) substituem o objeto
 * inteiro e precisam repetir a imagem, senão o cartão sai sem figura.
 */
export const IMAGEM_COMPARTILHAMENTO = {
  url: '/opengraph-image.png',
  width: 1200,
  height: 630,
  type: 'image/png',
  alt: 'Cálculo Oficial: calculadoras com a conta e a norma à mostra',
}
