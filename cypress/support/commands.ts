/// <reference types="cypress" />

// Custom command to upload a file
Cypress.Commands.add('uploadFile', (fileName: string) => {
  cy.fixture(fileName).then(fileContent => {
    cy.get('input[type="file"]').selectFile({
      contents: Cypress.Buffer.from(fileContent),
      fileName: fileName,
      mimeType: 'text/csv'
    })
  })
})

// Custom command to wait for data processing
Cypress.Commands.add('waitForProcessing', () => {
  cy.get('[data-testid="process-button"]', { timeout: 10000 })
    .should('not.be.disabled')
    .should('contain.text', 'Elabora Dati')
})

// Prevent Cypress from failing on uncaught exceptions
Cypress.on('uncaught:exception', (err, runnable) => {
  // returning false here prevents Cypress from failing the test
  return false
})