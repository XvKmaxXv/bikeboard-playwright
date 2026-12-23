import { test, expect } from '@playwright/test'
import { bikeActions } from '../support/actions/ads.actions'
import { myBike } from '../support/fixtures/bike'

import {
  setupAdCreationMock,
  setupAdCreationErrorMock,
  setupAdRejectionMock
} from '../support/mocks/ads.mocks'

test.describe('Cadastro de Anúncio', () => {
  let actions

  test.beforeEach(async ({ page }) => {
    actions = bikeActions(page)
    await actions.gotoHomePage()
    await actions.clickAdvertiseLink()
  })

  test('deve cadastrar um anúncio com sucesso', { tag: '@CAD0001' }, async ({ page }) => {
    await setupAdCreationMock(page, myBike)
    await actions.fillAdForm(myBike)
    await actions.submitAdForm()
    await actions.verifyAdCreated()
  })

  test(
    'deve exibir erro em cada campo obrigatório quando o formulário é enviado vazio',
    { tag: '@CAD0002' },
    async ({ page }) => {
      await actions.submitAdForm()

      const expectedAlerts = [
        'Título deve ter pelo menos 10 caracteres',
        'Descrição deve ter pelo menos 30 caracteres',
        'Marca é obrigatória',
        'Modelo é obrigatório',
        'Preço mínimo é R$ 100',
        'Ano é obrigatório',
        'Nome é obrigatório',
        'WhatsApp inválido (formato: 11999999999)'
      ]
      for (const message of expectedAlerts) {
        await expect(page.getByText(message)).toBeVisible()
      }
    }
  )

  test(
    'não deve cadastrar quando o WhatsApp tem formato inválido',
    { tag: '@CAD0003' },
    async ({ page }) => {
      await actions.fillAdForm({ ...myBike, whatsapp: '1111' })
      await actions.submitAdForm()
      await expect(page.getByText('WhatsApp inválido (formato: 11999999999)')).toBeVisible()
    }
  )

  test(
    'não deve cadastrar quando o WhatsApp tem menos de 10 dígitos',
    { tag: '@CAD0004' },
    async ({ page }) => {
      await actions.fillAdForm({ ...myBike, whatsapp: '119999999' })
      await actions.submitAdForm()
      await expect(page.getByText('WhatsApp deve ter 10 ou 11 dígitos')).toBeVisible()
    }
  )

  test(
    'não deve cadastrar quando a descrição tem menos de 30 caracteres',
    { tag: '@CAD0005' },
    async ({ page }) => {
      await actions.fillAdForm({ ...myBike, description: 'Bike muito bonita!' })
      await actions.submitAdForm()
      await expect(page.getByText('Descrição deve ter pelo menos 30 caracteres')).toBeVisible()
    }
  )

  test(
    'não deve cadastrar quando o preço é menor que R$ 100',
    { tag: '@CAD0006' },
    async ({ page }) => {
      await actions.fillAdForm({ ...myBike, price: 99 })
      await actions.submitAdForm()
      await actions.alertMessage('Preço (R$) *', 'Preço mínimo é R$ 100')
    }
  )

  test(
    'não deve cadastrar quando o título passa de 80 caracteres',
    { tag: '@CAD0007' },
    async ({ page }) => {
      await actions.fillAdForm({
        ...myBike,
        title: 'a'.repeat(81)
      })
      await actions.submitAdForm()
      await actions.alertMessage('Título do Anúncio *', 'Título deve ter no máximo 80 caracteres')
    }
  )

  test(
    'não deve cadastrar quando o título tem caracteres especiais',
    { tag: '@CAD0008' },
    async ({ page }) => {
      await actions.fillAdForm({
        ...myBike,
        title: 'Caloi Cross 1994 - clássica e conservada$'
      })
      await actions.submitAdForm()
      await actions.alertMessage('Título do Anúncio *', 'Título contém caracteres inválidos')
    }
  )

  test(
    'não deve cadastrar quando a descrição passa de 800 caracteres',
    { tag: '@CAD0009' },
    async ({ page }) => {
      await actions.fillAdForm({
        ...myBike,
        description: 'a'.repeat(801)
      })
      await actions.submitAdForm()
      await actions.alertMessage(
        'Descrição Detalhada *',
        'Descrição muito longa (máximo 800 caracteres)'
      )
    }
  )

  test(
    'não deve cadastrar quando o preço passa de R$ 100 mil',
    { tag: '@CAD0010' },
    async ({ page }) => {
      await actions.fillAdForm({
        ...myBike,
        price: 100001
      })
      await actions.submitAdForm()
      await actions.alertMessage('Preço (R$) *', 'Preço máximo é R$ 100.000')
    }
  )

  test(
    'não deve cadastrar quando o ano é anterior a 1980',
    { tag: '@CAD0011' },
    async ({ page }) => {
      await actions.fillAdForm({
        ...myBike,
        year: 1979
      })
      await actions.submitAdForm()
      await actions.alertMessage('Ano de Fabricação *', 'Ano mínimo é 1980')
    }
  )

  test(
    'não deve cadastrar quando o ano é posterior ao ano que vem',
    { tag: '@CAD0012' },
    async ({ page }) => {
      const currentYear = new Date().getFullYear()
      const invalidYear = currentYear + 2
      const maxYear = currentYear + 1
      await actions.fillAdForm({
        ...myBike,
        year: invalidYear
      })
      await actions.submitAdForm()
      await actions.alertMessage('Ano de Fabricação *', `Ano máximo é ${maxYear}`)
    }
  )

  test('não deve cadastrar quando o nome tem números', { tag: '@CAD0013' }, async ({ page }) => {
    await actions.fillAdForm({
      ...myBike,
      sellerName: 'Matheus Peyerl 666'
    })
    await actions.submitAdForm()
    await actions.alertMessage('Seu Nome *', 'Nome deve conter apenas letras')
  })

  test(
    'deve cadastrar com uma marca fora da lista ("Outra")',
    { tag: '@CAD0014' },
    async ({ page }) => {
      await setupAdCreationMock(page, myBike)
      await actions.fillAdForm({
        ...myBike,
        brand: 'Outra'
      })
      await actions.brandOthers('MatheusBike')
      const requestPromise = page.waitForRequest(
        req => req.url().endsWith('/anuncios') && req.method() === 'POST'
      )
      await actions.submitAdForm()
      const body = (await requestPromise).postDataJSON()
      expect(body.marca).toBe('MatheusBike')
      await actions.verifyAdCreated()
    }
  )

  test(
    'deve enviar o ano como número e o WhatsApp só com dígitos',
    { tag: '@CAD0015' },
    async ({ page }) => {
      await setupAdCreationMock(page, myBike)
      await actions.fillAdForm(myBike)
      const requestPromise = page.waitForRequest(
        req => req.url().endsWith('/anuncios') && req.method() === 'POST'
      )
      await actions.submitAdForm()
      const body = (await requestPromise).postDataJSON()
      expect(body.anoFabricacao).toBe(1994)
      expect(body.whatsapp).toBe('11930091001')
      expect(body.preco).toBe(1800)
      await actions.verifyAdCreated()
    }
  )

  test(
    'deve formatar o preço e o WhatsApp enquanto o usuário digita',
    { tag: '@CAD0016' },
    async ({ page }) => {
      await actions.fillAdForm(myBike)
      await actions.verifyMaskField('Preço (R$) *', '1.800')
      await actions.verifyMaskField('WhatsApp *', '(11) 93009-1001')
    }
  )

  test(
    'deve avisar quando a API falha ao criar o anúncio',
    { tag: '@CAD0017' },
    async ({ page }) => {
      await setupAdCreationErrorMock(page)
      await actions.fillAdForm(myBike)
      await actions.submitAdForm()
      await expect(page.getByText('Erro interno do servidor')).toBeVisible()
      await expect(page.getByText('Tente novamente em alguns minutos')).toBeVisible()
      await expect(page).toHaveURL(/\/cadastrar/)
      await expect(page.getByRole('button', { name: 'Publicar Anúncio' })).toBeEnabled()
    }
  )

  test(
    'deve mostrar a mensagem da API quando ela recusa o anúncio',
    { tag: '@CAD0018' },
    async ({ page }) => {
      await setupAdRejectionMock(page, 'Já existe um anúncio com este título')
      await actions.fillAdForm(myBike)
      await actions.submitAdForm()
      await expect(page.getByText('Já existe um anúncio com este título')).toBeVisible()
      await expect(page.getByText('Verifique os dados e tente novamente')).toBeVisible()
      await expect(page).toHaveURL(/\/cadastrar/)
      await expect(page.getByRole('button', { name: 'Publicar Anúncio' })).toBeEnabled()
    }
  )
})
