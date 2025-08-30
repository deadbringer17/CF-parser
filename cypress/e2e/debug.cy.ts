describe('Debug Test', () => {
  beforeEach(() => {
    // Capture console errors
    cy.window().then((win) => {
      cy.stub(win.console, 'error').as('consoleError')
    })
  })

  it('should debug the application flow', () => {
    cy.visit('/')
    cy.wait(2000)
    
    // Check if page loads correctly
    cy.contains('Generatore Codici Fiscali Italiani').should('be.visible')
    
    // Check if file input exists
    cy.get('input[type="file"]').should('exist')
    
    // Upload a simple CSV
    const simpleCsv = 'nome,cognome,data_nascita,luogo_nascita,sesso\nMario,Rossi,1990-01-01,Roma,M'
    cy.get('input[type="file"]').selectFile({
      contents: Cypress.Buffer.from(simpleCsv),
      fileName: 'simple.csv',
      mimeType: 'text/csv'
    }, { force: true })
    
    cy.wait(3000)
    
    // Check if "Elabora" button appears and is enabled
    cy.get('button').contains('Elabora').should('exist')
    cy.get('button').contains('Elabora').should('not.be.disabled')
    
    // Click the button and capture any errors
    cy.get('button').contains('Elabora').click()
    
    // Wait and check for console errors
    cy.wait(5000)
    
    // Check for console errors
    cy.get('@consoleError').then((stub) => {
      if (stub.callCount > 0) {
        cy.log('Console errors detected:', stub.getCalls().map(call => call.args))
      }
    })
    
    // Log current URL for debugging
    cy.url().then((url) => {
      cy.log('Current URL:', url)
    })
    
    // Check if we're still on home page or moved to results
    cy.get('body').then(($body) => {
      if ($body.text().includes('Risultati Elaborazione')) {
        cy.log('Successfully navigated to results page')
      } else {
        cy.log('Still on home page or error occurred')
        // Log the current page content for debugging
        cy.log('Page content:', $body.text().substring(0, 500))
      }
    })
  })
})