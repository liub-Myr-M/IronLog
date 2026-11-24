describe('IronLog — повний E2E сценарій з авторизованим користувачем', () => {
  const baseUrl = 'http://localhost:5173';

  const mockUser = {
    uid: 'test-user-123',
    displayName: 'Мирослав Тест',
    email: 'miroslav@example.com',
    photoURL: 'https://example.com/avatar.png',
  };

  const mockWorkouts = [
    {
      id: 'w-1',
      name: 'Тренування грудей',
      date: '2026-10-15T10:00:00.000Z',
      mainExercise: 'Жим лежачи (80кг × 8 × 4 підх.)',
      tonnage: 2560,
      time: '01:05:00',
      exercises: [{ name: 'Жим лежачи', sets: [{ weight: 80, reps: 8 }] }],
    },
    {
      id: 'w-2',
      name: 'Тренування спини',
      date: '2026-10-20T12:00:00.000Z',
      mainExercise: 'Станова тяга (120кг × 5 × 3 підх.)',
      tonnage: 1800,
      time: '01:15:00',
      exercises: [{ name: 'Станова тяга', sets: [{ weight: 120, reps: 5 }] }],
    },
  ];

  const visitWithAuth = (path, workouts = mockWorkouts) => {
    cy.visit(`${baseUrl}${path}`, {
      onBeforeLoad(win) {
        win.__CYPRESS_MOCK_USER__ = mockUser;
        win.__CYPRESS_MOCK_WORKOUTS__ = workouts;
      },
    });
  };

  it('LandingPage (/): перевіряє головну сторінку та перехід на /auth', () => {
    cy.visit(`${baseUrl}/`);
    cy.contains('Iron Log').should('be.visible');
    cy.contains('Твоє тренування.').should('be.visible');
    cy.contains('Android').should('be.visible');
    cy.contains('iOS (Beta)').should('be.visible');

    cy.contains('button', 'Мій профіль').click();
    cy.url().should('include', '/auth');
  });

  it('AuthPage (/auth): перевіряє форму входу та натискання кнопки Google', () => {
    cy.visit(`${baseUrl}/auth`);
    cy.contains('Мій профіль').should('be.visible');
    cy.contains('Вхід відбувається безпечно через').should('be.visible');
    cy.contains('button', 'Увійти через Google').should('be.enabled').click();
  });

  it('DashboardPage (/dashboard): рендерить дані авторизованого користувача та тоннаж', () => {
    visitWithAuth('/dashboard');
    cy.url().should('include', '/dashboard');
    cy.contains('Вітаємо, Мирослав!').should('be.visible');
    cy.contains('Мирослав Тест').should('be.visible');
    cy.contains('Динаміка тоннажу (кг)').should('be.visible');
    cy.contains('Загальний тоннаж (кг)').should('be.visible');
    cy.contains('Враховано всі тренування').should('be.visible');
  });

  it('DashboardPage (/dashboard): перевіряє порожній стан без тренувань', () => {
    visitWithAuth('/dashboard', []);
    cy.contains('Додайте тренування для відображення графіка').should('be.visible');
  });

  it('JournalPage (/journal): перевіряє список, пошук, фільтри, порожній результат і Скинути', () => {
    visitWithAuth('/journal');
    cy.url().should('include', '/journal');
    cy.contains('Твій Журнал').should('be.visible');
    cy.contains('Мирослав Тест').should('be.visible');
    cy.get('table tbody tr').should('have.length', 2);

    const searchInput = cy.get('input[placeholder="Пошук вправи або тренування..."]');

    searchInput.clear().type('Жим');
    cy.get('table tbody tr').should('have.length', 1);
    cy.contains('Тренування грудей').should('be.visible');

    searchInput.clear().type('НеіснуючаВправа123');
    cy.contains('За вашим запитом нічого не знайдено.').should('be.visible');

    cy.contains('button', 'Скинути').should('be.visible').click();
    cy.get('table tbody tr').should('have.length', 2);

    cy.get('input[type="date"]').clear().type('2026-10-20');
    cy.get('table tbody tr').should('have.length', 1);
    cy.contains('Тренування спини').should('be.visible');

    cy.get('input[type="date"]').clear();
    cy.get('select').select('Жим лежачи');
    cy.get('table tbody tr').should('have.length', 1);
  });

  it('JournalPage (/journal): перевіряє повідомлення про порожню базу', () => {
    visitWithAuth('/journal', []);
    cy.contains('Ще немає тренувань у базі даних.').should('be.visible');
  });
});
