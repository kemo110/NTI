const medicines = [
  {
    id: 'med-101',
    name: 'Paracetamol',
    stock: 100,
    sold: 40,
  },
  {
    id: 'med-202',
    name: 'Amoxicillin',
    stock: 50,
    sold: 50,
  },
];

function findMedicineByIdWithCallback(medicineId, callback) {
  setTimeout(() => {
    const medicine = medicines.find(
      (medicineItem) => medicineItem.id === medicineId
    );

    if (!medicine) {
      callback(new Error('Medicine was not found'));
      return;
    }

    callback(null, { ...medicine });
  }, 50);
}

function findMedicineById(medicineId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!medicineId) {
        reject(new Error('Medicine id is required'));
        return;
      }

      const medicine = medicines.find(
        (medicineItem) => medicineItem.id === medicineId
      );

      if (!medicine) {
        reject(new Error('Medicine was not found'));
        return;
      }

      resolve({ ...medicine });
    }, 50);
  });
}

function calculateAvailableStock(medicine) {
  return Math.max(medicine.stock - medicine.sold, 0);
}

function getMedicines() {
  return medicines.map((medicine) => ({ ...medicine }));
}

function ensureMedicineAvailable(medicine) {
  if (calculateAvailableStock(medicine) <= 0) {
    throw new Error('Medicine is out of stock');
  }

  return true;
}

function validateCustomer(customer) {
  const name = customer?.name?.trim() ?? "";
  const email = customer?.email?.trim().toLowerCase() ?? "";

  if (!name) {
    throw new Error("Customer name is required");
  }

  if (!email.includes("@")) {
    throw new Error("A valid customer email is required");
  }

  return { name, email };
}

function purchaseMedicineWithPromises(medicineId, customer) {
  return findMedicineById(medicineId).then((medicine) => {
    const validCustomer = validateCustomer(customer);

    ensureMedicineAvailable(medicine);

    return {
      id: `order-${medicine.id}`,
      status: "completed",
      customer: validCustomer,
      medicineId: medicine.id,
      availableStock: calculateAvailableStock(medicine),
    };
  });
}

async function purchaseMedicine(medicineId, customer) {
  try {
    const medicine = await findMedicineById(medicineId);

    const validCustomer = validateCustomer(customer);

    ensureMedicineAvailable(medicine);

    return {
      status: "success",
      message: "Medicine purchased successfully.",
      order: {
        id: `order-${medicine.id}`,
        status: "completed",
        customer: validCustomer,
        medicineId: medicine.id,
      },
    };
  } catch (error) {
    return {
      status: "error",
      message: error.message,
    };
  }
}

function printScenario(label, result) {
  console.log(`\n${label}`);
  console.log(JSON.stringify(result, null, 2));
}

async function runDemonstration() {
  console.log("Pharmacy Management System");

  findMedicineByIdWithCallback("med-101", (error, medicine) => {
    if (error) {
      console.error("Callback failed:", error.message);
      return;
    }

    console.log(`Callback lookup: ${medicine.name}`);
  });

  await findMedicineById("med-101")
    .then((medicine) => {
      const stock = calculateAvailableStock(medicine);
      console.log(`Promise lookup: ${stock} items available`);
    })
    .catch((error) => {
      console.error("Promise failed:", error.message);
    });

  const order1 = await purchaseMedicineWithPromises("med-101", {
    name: "Kareem Ahmed Saeed",
    email: "kareemahmedsaeed110@gmail.com",
  });

  printScenario("Promise purchase succeeds", order1);

  const order2 = await purchaseMedicine("med-101", {
    name: "Kareem Ahmed Saeed",
    email: "kareemahmedsaeed110@gmail.com",
  });

  printScenario("Async/Await purchase succeeds", order2);

  const invalidCustomer = await purchaseMedicine("med-101", {
    name: "Kareem Ahmed Saeed",
    email: "wrong-email",
  });

  printScenario("Invalid email is rejected", invalidCustomer);

  const outOfStock = await purchaseMedicine("med-202", {
    name: "Kareem Ahmed Saeed",
    email: "kareemahmedsaeed110@gmail.com",
  });

  printScenario("Out of stock medicine is rejected", outOfStock);

  const missingMedicine = await purchaseMedicine("med-999", {
    name: "Kareem Ahmed Saeed",
    email: "kareemahmedsaeed110@gmail.com",
  });

  printScenario("Missing medicine is rejected", missingMedicine);
}

runDemonstration();