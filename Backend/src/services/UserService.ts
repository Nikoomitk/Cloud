import { Types } from 'mongoose';
import { User } from '../model/UserModel';
import { UserNotFoundError } from '../core/CustomErrors';
import { UserResource } from '../core/Resources';

/**
 * Creates a new user.
 * The password stored in the database is hashed by a Mongoose pre-save hook.
 * The returned resource never exposes the password.
 */
export async function createUser(
    userResource: UserResource
): Promise<UserResource> {
    const user = await User.create({
        username: userResource.username,
        firstname: userResource.firstname,
        lastname: userResource.lastname,
        mail: userResource.mail,
        birthdate: userResource.birthdate,
        password: userResource.password, // hashed in model, not here
    });

    // Return a safe user object with no sensitive data included
    return {
        id: user.id,
        username: user.username,
        firstname: user.firstname,
        lastname: user.lastname,
        mail: user.mail,
        birthdate: user.birthdate,
        verified: user.verified,
        admin: user.admin,
        usedStorage: user.usedStorage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };
}

/**
 * Returns all users in the system.
 * Passwords are never returned.
 */
export async function getAllUser(): Promise<UserResource[]> {
    const arrUser = await User.find({}).exec();
    const arrUserRes = arrUser.map((user) => ({
        id: user.id,
        username: user.username,
        firstname: user.firstname,
        lastname: user.lastname,
        mail: user.mail,
        birthdate: user.birthdate,
        verified: user.verified,
        admin: user.admin,
        usedStorage: user.usedStorage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    }));
    return arrUserRes;
}

/**
 * Returns a single user identified by ID.
 */
export async function getUser(id: string): Promise<UserResource> {
    if (!id) {
        throw new UserNotFoundError('No id given, cannot get user.');
    }

    const user = await User.findById(id).exec();
    if (!user) {
        throw new UserNotFoundError(`No User with id ${id} found.`);
    }

    return {
        id: user.id,
        username: user.username,
        firstname: user.firstname,
        lastname: user.lastname,
        mail: user.mail,
        birthdate: user.birthdate,
        verified: user.verified,
        admin: user.admin,
        usedStorage: user.usedStorage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };
}

/**
 * Updates a user identified by ID.
 * Only fields provided in the userResource are modified.
 * Mongoose middleware handles hashing updated passwords.
 */
export async function updateUser(
    userResource: UserResource
): Promise<UserResource> {
    if (!userResource.id) {
        throw new UserNotFoundError('User id missing, cannot update');
    }

    const user = await User.findById(userResource.id).exec();
    if (!user) {
        throw new UserNotFoundError(
            `No User with id ${userResource.id} found, cannot update`
        );
    }

    // Update only values that are provided
    if (userResource.username) user.username = userResource.username;
    if (userResource.firstname) user.firstname = userResource.firstname;
    if (userResource.lastname) user.lastname = userResource.lastname;
    if (userResource.mail) user.mail = userResource.mail;
    if (userResource.birthdate) user.birthdate = userResource.birthdate;
    if (userResource.password) user.password = userResource.password;
    if (userResource.usedStorage) user.usedStorage = userResource.usedStorage;

    const changedUser = await user.save();

    return {
        id: changedUser.id,
        username: changedUser.username,
        firstname: changedUser.firstname,
        lastname: changedUser.lastname,
        mail: changedUser.mail,
        birthdate: changedUser.birthdate,
        verified: changedUser.verified,
        admin: changedUser.admin,
        usedStorage: changedUser.usedStorage,
        createdAt: changedUser.createdAt,
        updatedAt: changedUser.updatedAt,
    };
}

/**
 * Deletes a user by ID. Throws if no user was removed.
 */
export async function deleteUser(id: string): Promise<void> {
    if (!id) {
        throw new UserNotFoundError('No id given, cannot delete user.');
    }

    const userId = new Types.ObjectId(id);
    const res = await User.deleteOne({ _id: userId }).exec();

    if (res.deletedCount !== 1) {
        throw new UserNotFoundError('No user with deleted');
    }
}

// export async function sendVerificationMail(): Promise<void> {}
// export async function sendPasswordResetMail(): Promise<void> {}
// export async function resetUserPassword(): Promise<void> {}
