const isAdsList = url => url.pathname.endsWith('/anuncios')

const toApiAd = (bike, id) => ({
  id,
  titulo: bike.title,
  descricao: bike.description,
  marca: bike.brand,
  modelo: bike.model,
  preco: bike.price,
  anoFabricacao: bike.year,
  nomeVendedor: bike.sellerName,
  whatsapp: bike.whatsapp,
  status: 'aprovado',
  criadoEm: new Date().toISOString()
})

export const setupBoardMock = async (page, bikes) => {
  await page.route(isAdsList, route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        sucesso: true,
        anuncios: bikes.map((bike, i) => toApiAd(bike, i + 1))
      })
    })
  )
}

export const setupBoardErrorMock = async page => {
  await page.route(isAdsList, route =>
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ sucesso: false, erro: 'Falha no banco de dados' })
    })
  )
}
