import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateRequest } from '../src/domain';
import { seed } from '../src/seed';
import { executarComando } from '../src/services/reducer';

// Testes unitários da função validateRequest() (domain.ts).
// US1 -  submissão de um pedido.
//Os testes apresentam a validação da submissão

//teste 1

test('Aceitar um pedido válido', () => {
  const input = {
    // Preencher os três atributos

    title: 'Modo escuro',
    description: 'Adicionar um tema escuro à aplicação.',
    product: 'Produto A',
  };

  // Verificar que não é lançada uma exceção
  assert.doesNotThrow(() => validateRequest(input));
});

// teste 2

test('Rejeitar um pedido sem título', () => {
  const input = {
    title: '',
    description: 'Adicionar um tema escuro à aplicação.',
    product: 'Produto A',
  };

  assert.throws(() => validateRequest(input), /O título é obrigatório/);
});

//teste 3 -> o limite maximo do titulo é 100

test('Aceitar título com 99 caracteres', () => {
  const input = {
    title: 'a'.repeat(99),
    description: 'Descrição válida.',
    product: 'Produto A',
  };

  assert.doesNotThrow(() => validateRequest(input));
});

test('Aceitar título com 100 caracteres', () => {
  const input = {
    title: 'a'.repeat(100),
    description: 'Descrição válida.',
    product: 'Produto A',
  };

  assert.doesNotThrow(() => validateRequest(input));
});

test('Rejeitar título com 101 caracteres', () => {
  const input = {
    title: 'a'.repeat(101),
    description: 'Descrição válida.',
    product: 'Produto A',
  };

  assert.throws(() => validateRequest(input), /O título tem um máximo de 100 carateres/);
});

//teste 4

test('Rejeitar um pedido sem descrição', () => {
  const input = {
    title: 'Modo escuro',
    description: '',
    product: 'Produto A',
  };

  assert.throws(() => validateRequest(input), /A descrição é obrigatória/);
});

//teste 5 -> o maximo duma descricao é 2000 caracteres

test('Aceitar descrição com 2000 caracteres', () => {
  const input = {
    title: 'Modo escuro',
    description: 'a'.repeat(2000),
    product: 'Produto A',
  };

  assert.doesNotThrow(() => validateRequest(input));
});

test('Rejeitar descrição com 2001 caracteres', () => {
  const input = {
    title: 'Modo escuro',
    description: 'a'.repeat(2001),
    product: 'Produto A',
  };

  assert.throws(() => validateRequest(input), /A descrição tem um máximo de 2000 carateres/);
});

//teste 6

test('Rejeitar um pedido sem produto', () => {
  const input = {
    title: 'Modo escuro',
    description: 'Descrição válida.',
    product: '',
  };

  assert.throws(() => validateRequest(input), /Selecione um produto válido/);
});

test('Rejeitar um produto inexistente', () => {
  const input = {
    title: 'Modo escuro',
    description: 'Descrição válida.',
    product: 'Produto Z',
  };

  assert.throws(() => validateRequest(input), /Selecione um produto válido/);
});

//--------------------------------------------------------------------------------------

//TESTES DE INTEGRAÇÂO

// Integração entre reducer.ts, pedidos.ts
// Testes da submissão efetiva do pedido

//--------------------------------------------------------------------------------------------

// testeI 1

test('Criar um novo pedido', () => {
  const db = seed(); // obter os dados iniciais da aplicacação

  const input = {
    title: 'Modo escuro',
    description: 'Adicionar um tema escuro à aplicação.',
    product: 'Produto A',
  };

  const resultado = executarComando(db, 'joao', {
    type: 'submeterPedido',
    input: input,
  });

  assert.equal(resultado.state.requests.length, db.requests.length + 1);
});

//testeI 2 -> todos os novos pedidos devem começar no estado Submetido

test('Verificar o estado inicial de um pedido', () => {
  const db = seed();

  const input = {
    title: 'Modo escuro',
    description: 'Adicionar um tema escuro à aplicação.',
    product: 'Produto A',
  };

  const resultado = executarComando(db, 'joao', {
    type: 'submeterPedido',
    input: input,
  });

  const pedido = resultado.state.requests.find((p) => p.id === resultado.result);

  assert.equal(pedido?.status, 'Submetido');
});

//testeI 3

test('Verificar o autor do pedido', () => {
  const db = seed();

  const input = {
    title: 'Modo escuro',
    description: 'Adicionar um tema escuro à aplicação.',
    product: 'Produto A',
  };

  const resultado = executarComando(db, 'joao', {
    type: 'submeterPedido',
    input: input,
  });

  const pedido = resultado.state.requests.find((p) => p.id === resultado.result);

  assert.equal(pedido?.submittedBy, 'joao');
});

//testeI 4

test('Guardar corretamente os dados do pedido', () => {
  const db = seed();

  const input = {
    title: 'Modo escuro',
    description: 'Adicionar um tema escuro à aplicação.',
    product: 'Produto A',
  };

  const resultado = executarComando(db, 'joao', {
    type: 'submeterPedido',
    input: input,
  });

  const pedido = resultado.state.requests.find((p) => p.id === resultado.result);

  assert.equal(pedido?.title, input.title);
  assert.equal(pedido?.description, input.description);
  assert.equal(pedido?.product, input.product);
});

//testeI 5

test('Registar a submissão no histórico do pedido', () => {
  const db = seed();

  const input = {
    title: 'Modo escuro',
    description: 'Adicionar um tema escuro à aplicação.',
    product: 'Produto A',
  };

  const resultado = executarComando(db, 'joao', {
    type: 'submeterPedido',
    input: input,
  });

  const pedido = resultado.state.requests.find((p) => p.id === resultado.result);

  assert.equal(pedido?.history.length, 1);
});

//testeI 6

test('Impedir a submissão por um utilizador que não seja cliente', () => {
  const db = seed();

  const input = {
    title: 'Modo escuro',
    description: 'Descrição válida.',
    product: 'Produto A',
  };

  assert.throws(
    () =>
      executarComando(db, 'marta', {
        //verfica se lança a exceção
        type: 'submeterPedido',
        input: input,
      }),
    /O seu perfil não permite esta operação/,
  );
});

//testeI 7

test('Impedir a criação de um pedido inválido', () => {
  const db = seed();
  const quantidadeInicial = db.requests.length;

  const input = {
    title: '',
    description: 'Descrição válida.',
    product: 'Produto A',
  };

  assert.throws(
    () =>
      executarComando(db, 'joao', {
        type: 'submeterPedido',
        input: input,
      }),
    /O título é obrigatório/,
  );

  assert.equal(db.requests.length, quantidadeInicial); // garantir que a coleção original mantém o mesmo número de pedidos
});
