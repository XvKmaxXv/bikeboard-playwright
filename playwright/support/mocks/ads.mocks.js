export const setupAdCreationMock = async (page, bikeData) => {
  await page.route('**/anuncios', async route => {
    if (route.request().method() !== 'POST') {
      return route.continue()
    }

    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        sucesso: true,
        mensagem: 'Anúncio criado com sucesso!',
        anuncio: {
          id: 1,
          titulo: bikeData.title,
          descricao: bikeData.description,
          marca: bikeData.brand,
          modelo: bikeData.model,
          preco: bikeData.price,
          anoFabricacao: bikeData.year,
          nomeVendedor: bikeData.sellerName,
          whatsapp: bikeData.whatsapp,
          status: 'em analise',
          criadoEm: new Date().toISOString(),
          atualizadoEm: new Date().toISOString()
        }
      })
    })
  })
}
export const setupAdCreationErrorMock = async page => {
  await page.route('**/anuncios', async route => {
    if (route.request().method() !== 'POST') {
      return route.continue()
    }

    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ sucesso: false, erro: 'Falha no banco de dados' })
    })
  })
}
export const setupAdRejectionMock = async (page, message) => {
  await page.route('**/anuncios', async route => {
    if (route.request().method() !== 'POST') {
      return route.continue()
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ sucesso: false, erro: message })
    })
  })
}
