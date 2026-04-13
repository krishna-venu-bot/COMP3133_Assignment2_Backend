const express = require('express');
const { ApolloServer, gql } = require('apollo-server-express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());

mongoose.connect('mongodb+srv://krishnavenu_db_user:KskfwF6Y6tRAt5eK@assignment2.dbiiyva.mongodb.net/?appName=Assignment2');

const User = mongoose.model('User', {
  username: String,
  email: String,
  password: String
});

const Employee = mongoose.model('Employee', {
  first_name: String,
  last_name: String,
  email: String,
  department: String,
  position: String,
  salary: Number,
  employee_image: String
});

const typeDefs = gql`
  type User {
    _id: ID
    username: String
    email: String
  }

  type AuthPayload {
    token: String
  }

  type Employee {
    _id: ID
    first_name: String
    last_name: String
    email: String
    department: String
    position: String
    salary: Float
    employee_image: String
  }

  type Query {
    getAllEmployees: [Employee]
    getEmployeeById(id: ID!): Employee
    searchEmployees(department: String, position: String): [Employee]
  }

  type Mutation {
    signup(username: String!, email: String!, password: String!): User
    login(email: String!, password: String!): AuthPayload
    addEmployee(
      first_name: String!
      last_name: String!
      email: String!
      department: String!
      position: String!
      salary: Float
      employee_image: String
    ): Employee
    updateEmployee(
      id: ID!
      first_name: String!
      last_name: String!
      email: String!
      department: String!
      position: String!
      salary: Float
      employee_image: String
    ): Employee
    deleteEmployee(id: ID!): String
  }
`;

const resolvers = {
  Query: {
    getAllEmployees: async () => await Employee.find(),
    getEmployeeById: async (_, { id }) => {return await Employee.findById(id);
    },
    searchEmployees: async (_, { department, position }) => {
      const filter = {};
      if (department) filter.department = department;
      if (position) filter.position = position;
      return await Employee.find(filter);
    }
  },
  Mutation: {
    signup: async (_, args) => await User.create(args),
    login: async (_, { email, password }) => {
      const user = await User.findOne({ email, password });
      if (!user) throw new Error('Invalid credentials');
      return { token: 'fake-token' };
    },
    addEmployee: async (_, args) => await Employee.create(args),
    updateEmployee: async (_, { id, ...rest }) =>
      await Employee.findByIdAndUpdate(id, rest, { new: true }),
    deleteEmployee: async (_, { id }) => {
      await Employee.findByIdAndDelete(id);
      return 'Deleted';
    }
  }
};

async function startServer() {
  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });

  app.listen(4000, () => {
    console.log('Server running at http://localhost:4000/graphql');
  });
}

startServer();