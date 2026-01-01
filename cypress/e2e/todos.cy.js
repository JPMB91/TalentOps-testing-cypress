describe("Todo List App", () => {
  const API_URL = "http://localhost:3000/todos";
  beforeEach(() => {
    cy.visit("/");
  });

  it("debe cargar y mostrar todas las tareas iniciales", () => {
    cy.get('[data-cy="todo-list"]').should("be.visible");
    cy.get('[data-cy="todo-list"] li').should("have.length.at.least", 1);
  });

  it("debe agregar una nueva tarea", () => {
    const nuevoTodo = "Aprender Cypress";

    cy.get('[data-cy="new-todo-input"]').type(nuevoTodo);
    cy.get('[data-cy="add-todo-btn"]').click();

    cy.contains(nuevoTodo).should("be.visible");
  });

  it("debe crear una nueva tarea exitosamente llamando a la API", () => {
    const newTodo = {
      title: "Nuevo tarea desde API",
      completed: false,
    };

    cy.request("POST", API_URL, newTodo).then((response) => {
      expect(response.status).to.eq(201);
      expect(response.body).to.have.property("id");
      expect(response.body.title).to.eq(newTodo.title);
      expect(response.body.completed).to.eq(false);
    });
  });

  it("se debe poder marcar una tarea como completada", () => {
    cy.get('[data-cy^="todo-checkbox-"]').first().check();
    cy.get('[data-cy^="todo-checkbox-"]').first().should("be.checked");
  });

  it("se debe poder eliminar una tarea", () => {
    cy.get('[data-cy="todo-list"] li').then(($items) => {
      const initialCount = $items.length;
      cy.get('[data-cy^="todo-delete-"]').first().click();
      cy.get('[data-cy="todo-list"] li').should(
        "have.length",
        initialCount - 1
      );
    });
  });

  it("debe filtrar tareas activas", () => {
    cy.get('[data-cy="filter-active"]').click();
    cy.get('[data-cy="todo-list"] li .completed').should("not.exist");
  });

  it("debe filtrar tareas completadas", () => {
    cy.get('[data-cy^="todo-checkbox-"]').first().check();
    cy.get('[data-cy="filter-completed"]').click();
    cy.get('[data-cy="todo-list"] li').should("have.length.at.least", 1);
  });

  it('debe retornar 404 para una tarea que no existe', () => {
      cy.request({
        method: 'GET',
        url: `${API_URL}/99999`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });


  it('NO debe agregar un todo con título vacío', () => {
    // Contar todos iniciales
    cy.get('[data-cy="todo-list"] li').then($items => {
      const initialCount = $items.length;
      
      // Intentar enviar formulario vacío
      cy.get('[data-cy="new-todo-input"]').clear();
      cy.get('[data-cy="add-todo-btn"]').click();
      
      // Verificar que no se agregó ningún todo
      cy.get('[data-cy="todo-list"] li').should('have.length', initialCount);
      
      // Verificar que el input tiene el atributo required (HTML5 validation)
      cy.get('[data-cy="new-todo-input"]').should('have.attr', 'required');
    });
  })
});
