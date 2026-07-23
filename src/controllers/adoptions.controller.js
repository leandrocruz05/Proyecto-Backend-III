import { adoptionsService, petsService, usersService } from "../services/index.js";

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

const isValidObjectId = (value) => objectIdRegex.test(value);

export const createAdoptionsController = ({
    adoptionsService: adoptions,
    petsService: pets,
    usersService: users
}) => {
    const getAllAdoptions = async (req, res) => {
        try {
            const result = await adoptions.getAll();
            res.send({ status: "success", payload: result });
        } catch (error) {
            res.status(500).send({ status: "error", error: "Internal server error" });
        }
    };

    const getAdoption = async (req, res) => {
        try {
            const adoptionId = req.params.aid;

            if (!isValidObjectId(adoptionId)) {
                return res.status(400).send({ status: "error", error: "Invalid adoption id" });
            }

            const adoption = await adoptions.getBy({ _id: adoptionId });
            if (!adoption) {
                return res.status(404).send({ status: "error", error: "Adoption not found" });
            }

            res.send({ status: "success", payload: adoption });
        } catch (error) {
            res.status(500).send({ status: "error", error: "Internal server error" });
        }
    };

    const createAdoption = async (req, res) => {
        try {
            const { uid, pid } = req.params;

            if (!isValidObjectId(uid) || !isValidObjectId(pid)) {
                return res.status(400).send({ status: "error", error: "Invalid user id or pet id" });
            }

            const user = await users.getUserById(uid);
            if (!user) {
                return res.status(404).send({ status: "error", error: "user Not found" });
            }

            const pet = await pets.getBy({ _id: pid });
            if (!pet) {
                return res.status(404).send({ status: "error", error: "Pet not found" });
            }

            if (pet.adopted) {
                return res.status(400).send({ status: "error", error: "Pet is already adopted" });
            }

            user.pets.push(pet._id);
            await users.update(user._id, { pets: user.pets });
            await pets.update(pet._id, { adopted: true, owner: user._id });
            const adoption = await adoptions.create({ owner: user._id, pet: pet._id });

            res.send({ status: "success", message: "Pet adopted", payload: adoption._id });
        } catch (error) {
            res.status(500).send({ status: "error", error: "Internal server error" });
        }
    };

    return {
        createAdoption,
        getAllAdoptions,
        getAdoption
    };
};

const adoptionsController = createAdoptionsController({
    adoptionsService,
    petsService,
    usersService
});

export default adoptionsController;