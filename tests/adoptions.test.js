import express from "express";
import supertest from "supertest";
import { expect } from "chai";
import { createAdoptionsController } from "../src/controllers/adoptions.controller.js";
import { buildAdoptionRouter } from "../src/routes/adoption.router.js";

const ids = {
    user: "64b7f9c2e1a4f5a1b8c9d0e1",
    pet: "64b7f9c2e1a4f5a1b8c9d0e2",
    adoption: "64b7f9c2e1a4f5a1b8c9d0e3",
    missingUser: "64b7f9c2e1a4f5a1b8c9d0e4",
    missingPet: "64b7f9c2e1a4f5a1b8c9d0e5",
    missingAdoption: "64b7f9c2e1a4f5a1b8c9d0e6"
};

const buildTestApi = ({
    usersService,
    petsService,
    adoptionsService
}) => {
    const app = express();
    app.use(express.json());

    const controller = createAdoptionsController({
        usersService,
        petsService,
        adoptionsService
    });

    app.use("/api/adoptions", buildAdoptionRouter(controller));

    return supertest(app);
};

describe("Functional tests - adoption.router.js", () => {
    describe("GET /api/adoptions", () => {
        it("debe devolver 200 y el listado completo de adopciones", async () => {
            const fakeAdoptions = [
                { _id: ids.adoption, owner: ids.user, pet: ids.pet }
            ];

            const requester = buildTestApi({
                usersService: {},
                petsService: {},
                adoptionsService: {
                    getAll: async () => fakeAdoptions
                }
            });

            const { statusCode, body } = await requester.get("/api/adoptions");

            expect(statusCode).to.equal(200);
            expect(body).to.deep.equal({
                status: "success",
                payload: fakeAdoptions
            });
        });

        it("debe devolver 500 si ocurre un error interno al listar adopciones", async () => {
            const requester = buildTestApi({
                usersService: {},
                petsService: {},
                adoptionsService: {
                    getAll: async () => {
                        throw new Error("internal list error");
                    }
                }
            });

            const response = await requester.get("/api/adoptions");

            expect(response.statusCode).to.equal(500);
        });
    });

    describe("GET /api/adoptions/:aid", () => {
        it("debe devolver 200 cuando la adopcion existe", async () => {
            const fakeAdoption = { _id: ids.adoption, owner: ids.user, pet: ids.pet };

            const requester = buildTestApi({
                usersService: {},
                petsService: {},
                adoptionsService: {
                    getBy: async ({ _id }) => (_id === ids.adoption ? fakeAdoption : null)
                }
            });

            const { statusCode, body } = await requester.get(`/api/adoptions/${ids.adoption}`);

            expect(statusCode).to.equal(200);
            expect(body.status).to.equal("success");
            expect(body.payload).to.deep.equal(fakeAdoption);
        });

        it("debe devolver 404 cuando la adopcion no existe", async () => {
            const requester = buildTestApi({
                usersService: {},
                petsService: {},
                adoptionsService: {
                    getBy: async () => null
                }
            });

            const { statusCode, body } = await requester.get(`/api/adoptions/${ids.missingAdoption}`);

            expect(statusCode).to.equal(404);
            expect(body).to.deep.equal({ status: "error", error: "Adoption not found" });
        });

        it("debe devolver 400 cuando aid no cumple formato ObjectId", async () => {
            const requester = buildTestApi({
                usersService: {},
                petsService: {},
                adoptionsService: {
                    getBy: async () => {
                        throw new Error("No deberia llamarse para un id invalido");
                    }
                }
            });

            const { statusCode, body } = await requester.get("/api/adoptions/id-invalido");

            expect(statusCode).to.equal(400);
            expect(body).to.deep.equal({ status: "error", error: "Invalid adoption id" });
        });
    });

    describe("POST /api/adoptions/:uid/:pid", () => {
        const baseUser = {
            _id: ids.user,
            pets: []
        };

        const basePet = {
            _id: ids.pet,
            adopted: false
        };

        it("debe devolver 200 y crear la adopcion cuando usuario y mascota son validos", async () => {
            const callTrace = {
                userUpdate: null,
                petUpdate: null,
                createAdoption: null
            };

            const requester = buildTestApi({
                usersService: {
                    getUserById: async (uid) => (uid === ids.user ? { ...baseUser, pets: [] } : null),
                    update: async (id, doc) => {
                        callTrace.userUpdate = { id, doc };
                    }
                },
                petsService: {
                    getBy: async ({ _id }) => (_id === ids.pet ? { ...basePet } : null),
                    update: async (id, doc) => {
                        callTrace.petUpdate = { id, doc };
                    }
                },
                adoptionsService: {
                    create: async (doc) => {
                        callTrace.createAdoption = doc;
                        return { _id: ids.adoption };
                    }
                }
            });

            const { statusCode, body } = await requester.post(`/api/adoptions/${ids.user}/${ids.pet}`);

            expect(statusCode).to.equal(200);
            expect(body).to.deep.equal({
                status: "success",
                message: "Pet adopted",
                payload: ids.adoption
            });
            expect(callTrace.userUpdate).to.deep.equal({
                id: ids.user,
                doc: { pets: [ids.pet] }
            });
            expect(callTrace.petUpdate).to.deep.equal({
                id: ids.pet,
                doc: { adopted: true, owner: ids.user }
            });
            expect(callTrace.createAdoption).to.deep.equal({
                owner: ids.user,
                pet: ids.pet
            });
        });

        it("debe devolver 404 cuando el usuario no existe", async () => {
            const requester = buildTestApi({
                usersService: {
                    getUserById: async () => null,
                    update: async () => {
                        throw new Error("No deberia llamar update de usuario");
                    }
                },
                petsService: {
                    getBy: async () => {
                        throw new Error("No deberia buscar mascota si no hay usuario");
                    },
                    update: async () => {
                        throw new Error("No deberia actualizar mascota");
                    }
                },
                adoptionsService: {
                    create: async () => {
                        throw new Error("No deberia crear adopcion");
                    }
                }
            });

            const { statusCode, body } = await requester.post(`/api/adoptions/${ids.missingUser}/${ids.pet}`);

            expect(statusCode).to.equal(404);
            expect(body).to.deep.equal({ status: "error", error: "user Not found" });
        });

        it("debe devolver 404 cuando la mascota no existe", async () => {
            const requester = buildTestApi({
                usersService: {
                    getUserById: async () => ({ ...baseUser }),
                    update: async () => {
                        throw new Error("No deberia actualizar usuario");
                    }
                },
                petsService: {
                    getBy: async () => null,
                    update: async () => {
                        throw new Error("No deberia actualizar mascota");
                    }
                },
                adoptionsService: {
                    create: async () => {
                        throw new Error("No deberia crear adopcion");
                    }
                }
            });

            const { statusCode, body } = await requester.post(`/api/adoptions/${ids.user}/${ids.missingPet}`);

            expect(statusCode).to.equal(404);
            expect(body).to.deep.equal({ status: "error", error: "Pet not found" });
        });

        it("debe devolver 400 cuando la mascota ya esta adoptada", async () => {
            const requester = buildTestApi({
                usersService: {
                    getUserById: async () => ({ ...baseUser }),
                    update: async () => {
                        throw new Error("No deberia actualizar usuario");
                    }
                },
                petsService: {
                    getBy: async () => ({ ...basePet, adopted: true }),
                    update: async () => {
                        throw new Error("No deberia actualizar mascota");
                    }
                },
                adoptionsService: {
                    create: async () => {
                        throw new Error("No deberia crear adopcion");
                    }
                }
            });

            const { statusCode, body } = await requester.post(`/api/adoptions/${ids.user}/${ids.pet}`);

            expect(statusCode).to.equal(400);
            expect(body).to.deep.equal({ status: "error", error: "Pet is already adopted" });
        });

        it("debe devolver 400 cuando uid o pid tienen formato invalido", async () => {
            const requester = buildTestApi({
                usersService: {
                    getUserById: async () => {
                        throw new Error("No deberia buscar usuario con ids invalidos");
                    },
                    update: async () => {
                        throw new Error("No deberia actualizar usuario");
                    }
                },
                petsService: {
                    getBy: async () => {
                        throw new Error("No deberia buscar mascota con ids invalidos");
                    },
                    update: async () => {
                        throw new Error("No deberia actualizar mascota");
                    }
                },
                adoptionsService: {
                    create: async () => {
                        throw new Error("No deberia crear adopcion");
                    }
                }
            });

            const { statusCode, body } = await requester.post("/api/adoptions/uid-invalido/pid-invalido");

            expect(statusCode).to.equal(400);
            expect(body).to.deep.equal({
                status: "error",
                error: "Invalid user id or pet id"
            });
        });
    });
});
