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
    'não deve cadastrar quando a descricao do titulo tem mais de oitenta caracteres',
    { tag: '@CAD0007' },
    async ({ page }) => {
      await actions.fillAdForm({
        ...myBike,
        title: 'Teste de bikes acima de oitenta caracteres para dar uma mensagem de erro 22/12/2026'
      })
      await actions.submitAdForm()
      await actions.alertMessage('Título do Anúncio *', 'Título deve ter no máximo 80 caracteres')
    }
  )
  test(
    'não deve cadastrar quando a descricao do titulo tem caracteres especiais',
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
    'não deve cadastrar quando a descricao detalhada contem acima de 800 caracteres',
    { tag: '@CAD0009' },
    async ({ page }) => {
      await actions.fillAdForm({
        ...myBike,
        description:
          'Lorem ipsum dolor sit amet. Hic alias unde sed incidunt quam qui aperiam laudantium? Aut quia exercitationem At magni quibusdam non modi iure. </p><p>Vel quia commodi a eaque ipsa qui galisum explicabo vel ducimus laudantium. Et architecto dolores ut quibusdam rerum et distinctio tempore qui Quis voluptas. Ut ullam eius sit fuga itaque cum tempora quibusdam est perferendis praesentium. Rem galisum voluptate ea quia architecto est quia omnis. </p><p>Et rerum officiis qui suscipit neque est necessitatibus mollitia qui minima sunt aut delectus nostrum aut pariatur Quis cum quia velit? Sit repellat dolore qui sequi reiciendis et quis odit et voluptatibus debitis non aliquid rerum. Ex aperiam enim non placeat aperiam id magni suscipit non dolore ipsam et soluta laborum est atque delectus  est atque delectus.'
      })
      await actions.submitAdForm()
      await actions.alertMessage(
        'Descrição Detalhada *',
        'Descrição muito longa (máximo 800 caracteres)'
      )
    }
  )
  test(
    'não deve cadastrar quando o preço for acima de 100 mil',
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
    'não deve cadastrar quando o ano de fabricação é menor que 1980',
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
    'não deve cadastrar quando o ano de fabricação é dois ano maior que o atual',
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
  test(
    'não deve cadastrar quando o seu nome tiver algum numero cadastrado',
    { tag: '@CAD0013' },
    async ({ page }) => {
      await actions.fillAdForm({
        ...myBike,
        sellerName: 'Matheus Peyerl 666'
      })
      await actions.submitAdForm()
      await actions.alertMessage('Seu Nome *', 'Nome deve conter apenas letras')
    }
  )
  test(
    'deve cadastrar quando informado o campo de texto com a marca Outra for escolhida',
    { tag: '@CAD0014' },
    async ({ page }) => {
      await setupAdCreationMock(page, myBike)
      await actions.fillAdForm({
        ...myBike,
        brand: 'Outra'
      })
      await actions.brandOthers('MatheusBike')
      await actions.submitAdForm()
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
    'deve enviar as náscaras de valor e whatsapp enquanto digita',
    { tag: '@CAD0016' },
    async ({ page }) => {
      await actions.fillAdForm(myBike)
      await actions.submitAdForm()
      await actions.verifyMaskField('Preço (R$) *', '1.800')
      await actions.verifyMaskField('WhatsApp *', '(11) 93009-1001')
    }
  )
  test('deve trazer um falha de API', { tag: '@CAD0017' }, async ({ page }) => {
    await setupAdCreationErrorMock(page)
    await actions.fillAdForm(myBike)
    await actions.submitAdForm()
    await expect(page.getByText('Erro interno do servidor')).toBeVisible()
    await expect(page.getByText('Tente novamente em alguns minutos')).toBeVisible()
    await expect(page).toHaveURL(/\/cadastrar/)
    await expect(page.getByRole('button', { name: 'Publicar Anúncio' })).toBeEnabled()
  })
  test(
    'deve mostrar a ,emsage, da API quando ela recusa o anuncio',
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
