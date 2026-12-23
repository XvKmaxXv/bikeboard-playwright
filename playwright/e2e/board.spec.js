import { test, expect } from '@playwright/test'
import { myBike } from '../support/fixtures/bike'

import { setupBoardMock } from '../support/mocks/board.mocks'

test.describe('Listagem de Anúncios', () => {
  test('deve listar os anúncios aprovados', { tag: '@BRD0001' }, async ({ page }) => {
    await setupBoardMock(page, [myBike])
    const requestPromise = page.waitForRequest(req => req.url().includes('status=aprovado'))
    await page.goto('/board')
    await requestPromise
    await expect(page.getByText(myBike.title)).toBeVisible()
    await expect(page.getByText(`${myBike.brand} • ${myBike.model}`)).toBeVisible()
    await expect(page.getByText(myBike.description)).toBeVisible()
    await expect(page.getByText(myBike.sellerName)).toBeVisible()
    await expect(page.getByText('1.800')).toBeVisible()
  })

  test(
    'deve mostrar o estado vazio quando não há anúncios',
    { tag: '@BRD0002' },
    async ({ page }) => {
      await setupBoardMock(page, [])
      await page.goto('/board')
      await expect(page.getByText('Nenhuma bicicleta encontrada')).toBeVisible()
      await expect(page.getByText('Seja o primeiro a anunciar')).toBeVisible()
      await page.getByRole('link', { name: 'Seja o primeiro a anunciar' }).click()
      await expect(page).toHaveURL(/\/cadastrar/)
    }
  )
})
