import { test, expect } from '@playwright/test'
import { bikeActions } from '../support/actions/ads.actions'
import { myBike } from '../support/fixtures/bike'

import { setupAdCreationMock } from '../support/mocks/ads.mocks'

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
})
