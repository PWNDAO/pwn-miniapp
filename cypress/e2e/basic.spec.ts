context('Basic Navigation', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('should navigate to the home page', () => {
    cy.url().should('eq', 'http://localhost:8080/')
    cy.contains('Home').should('exist')
  })

  it('should navigate to my loans page', () => {
    cy.visit('/loans')
    cy.url().should('eq', 'http://localhost:8080/loans')
    cy.contains('My Loans').should('exist')
  })

  it('should navigate to strategy page', () => {
    cy.visit('/strategy/1/supply')
    cy.url().should('eq', 'http://localhost:8080/strategy/1/supply')
    cy.contains('Terms').should('exist')
  })
})
