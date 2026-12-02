class Specialty {
  final String id;
  String name;
  String clinicRoom;

  Specialty({
    required this.id,
    required this.name,
    required this.clinicRoom,
  });

  @override
  String toString() => '[$id] اختصاص: $name (العيادة: $clinicRoom)';
}

class Doctor {
  final String id;
  String name;
  String specialtyId;
  String phone;

  Doctor({
    required this.id,
    required this.name,
    required this.specialtyId,
    required this.phone,
  });
}

class Patient {
  final String id;
  String name;
  int age;
  String doctorId;

  Patient({
    required this.id,
    required this.name,
    required this.age,
    required this.doctorId,
  });

  @override
  String toString() => '[$id] المريض: $name | العمر: $age | رقم الطبيب: $doctorId';
}

class AlHayatHospital {
  final String hospitalName = 'مشفى الحياة';
  final List<Specialty> specialties = [];
  final List<Doctor> doctors = [];
  final List<Patient> patients = [];

  void addSpecialty(Specialty specialty) {
    specialties.add(specialty);
    print('تمت إضافة التخصص: ${specialty.name} - ${specialty.clinicRoom}');
  }

  void updateSpecialty(String id, {String? newName, String? newClinicRoom}) {
    final index = specialties.indexWhere((s) => s.id == id);
    if (index == -1) {
      print('لم يتم العثور على التخصص بالمعرف $id');
      return;
    }
    if (newName != null) specialties[index].name = newName;
    if (newClinicRoom != null) specialties[index].clinicRoom = newClinicRoom;
    print('تم تعديل بيانات التخصص [$id] بنجاح.');
  }

  void displaySpecialties() {
    print('\n=== عيادات وتخصصات $hospitalName ===');
    if (specialties.isEmpty) {
      print('لا توجد تخصصات مسجلة حالياً.');
      return;
    }
    for (var s in specialties) {
      print(s);
    }
  }

  void addDoctor(Doctor doctor) {
    final exists = specialties.any((s) => s.id == doctor.specialtyId);
    if (!exists) {
      print('تعذر إضافة الدكتور ${doctor.name}: التخصص (${doctor.specialtyId}) غير موجود.');
      return;
    }
    doctors.add(doctor);
    print('تمت إضافة الدكتور: ${doctor.name}');
  }

  void updateDoctor(String id, {String? newName, String? newSpecialtyId, String? newPhone}) {
    final index = doctors.indexWhere((d) => d.id == id);
    if (index == -1) {
      print('لم يتم العثور على الطبيب بالمعرف $id');
      return;
    }
    if (newSpecialtyId != null && !specialties.any((s) => s.id == newSpecialtyId)) {
      print('التخصص الجديد ($newSpecialtyId) غير موجود.');
      return;
    }
    if (newName != null) doctors[index].name = newName;
    if (newSpecialtyId != null) doctors[index].specialtyId = newSpecialtyId;
    if (newPhone != null) doctors[index].phone = newPhone;
    print('تم تعديل بيانات الدكتور [$id] بنجاح.');
  }

  void deleteDoctor(String id) {
    final hasPatients = patients.any((p) => p.doctorId == id);
    if (hasPatients) {
      print('لا يمكن حذف الطبيب [$id] لأن لديه مرضى مسجلين حالياً.');
      return;
    }
    final removed = doctors.where((d) => d.id == id).toList();
    if (removed.isEmpty) {
      print('لم يتم العثور على الطبيب بالمعرف $id');
      return;
    }
    doctors.removeWhere((d) => d.id == id);
    print('تم حذف الدكتور: ${removed.first.name}');
  }

  int getPatientCountForDoctor(String doctorId) {
    return patients.where((p) => p.doctorId == doctorId).length;
  }

  void displayDoctors() {
    print('\n=== أطباء $hospitalName وعدد مرضاهم ===');
    if (doctors.isEmpty) {
      print('لا يوجد أطباء مسجلون حالياً.');
      return;
    }
    for (var doc in doctors) {
      final spec = specialties.firstWhere(
        (s) => s.id == doc.specialtyId,
        orElse: () => Specialty(id: '-', name: 'غير محدد', clinicRoom: '-'),
      );
      final count = getPatientCountForDoctor(doc.id);
      print(
        '[${doc.id}] د. ${doc.name} | التخصص: ${spec.name} (${spec.clinicRoom}) | الهاتف: ${doc.phone} | عدد المرضى: $count',
      );
    }
  }

  void addPatient(Patient patient) {
    final docExists = doctors.any((d) => d.id == patient.doctorId);
    if (!docExists) {
      print('تعذر تسجيل المريض ${patient.name}: الطبيب (${patient.doctorId}) غير موجود.');
      return;
    }
    patients.add(patient);
    print('تم تسجيل المريض: ${patient.name} لدى الطبيب [${patient.doctorId}]');
  }

  void updatePatient(String id, {String? newName, int? newAge, String? newDoctorId}) {
    final index = patients.indexWhere((p) => p.id == id);
    if (index == -1) {
      print('لم يتم العثور على المريض بالمعرف $id');
      return;
    }
    if (newDoctorId != null && !doctors.any((d) => d.id == newDoctorId)) {
      print('الطبيب الجديد ($newDoctorId) غير موجود.');
      return;
    }
    if (newName != null) patients[index].name = newName;
    if (newAge != null) patients[index].age = newAge;
    if (newDoctorId != null) patients[index].doctorId = newDoctorId;
    print('تم تعديل بيانات المريض [$id] بنجاح.');
  }

  void deletePatient(String id) {
    final removed = patients.where((p) => p.id == id).toList();
    if (removed.isEmpty) {
      print('لم يتم العثور على المريض بالمعرف $id');
      return;
    }
    patients.removeWhere((p) => p.id == id);
    print('تم حذف المريض: ${removed.first.name}');
  }

  void displayPatients() {
    print('\n=== قائمة المرضى في $hospitalName ===');
    if (patients.isEmpty) {
      print('لا يوجد مرضى مسجلون حالياً.');
      return;
    }
    for (var p in patients) {
      final doc = doctors.firstWhere(
        (d) => d.id == p.doctorId,
        orElse: () => Doctor(id: '-', name: 'غير محدد', specialtyId: '-', phone: '-'),
      );
      print('[${p.id}] ${p.name} | العمر: ${p.age} | الطبيب المعالج: د. ${doc.name}');
    }
  }
}

void main() {
  final hospital = AlHayatHospital();

  hospital.addSpecialty(Specialty(id: 'SP1', name: 'عظمية', clinicRoom: 'عيادة 101'));
  hospital.addSpecialty(Specialty(id: 'SP2', name: 'قلبية', clinicRoom: 'عيادة 102'));
  hospital.addSpecialty(Specialty(id: 'SP3', name: 'أطفال', clinicRoom: 'عيادة 103'));

  hospital.updateSpecialty('SP1', newName: 'جراحة عظمية ومفاصل', newClinicRoom: 'عيادة 201');
  hospital.displaySpecialties();

  hospital.addDoctor(Doctor(id: 'D1', name: 'أحمد منصور', specialtyId: 'SP1', phone: '099111222'));
  hospital.addDoctor(Doctor(id: 'D2', name: 'سارة الخطيب', specialtyId: 'SP2', phone: '099333444'));
  hospital.addDoctor(Doctor(id: 'D3', name: 'رامي حسن', specialtyId: 'SP3', phone: '099555666'));

  hospital.updateDoctor('D1', newPhone: '099000111');

  hospital.addPatient(Patient(id: 'P1', name: 'خالد علي', age: 34, doctorId: 'D1'));
  hospital.addPatient(Patient(id: 'P2', name: 'منى سالم', age: 28, doctorId: 'D1'));
  hospital.addPatient(Patient(id: 'P3', name: 'محمود يوسف', age: 45, doctorId: 'D1'));
  hospital.addPatient(Patient(id: 'P4', name: 'ليلى عمر', age: 19, doctorId: 'D1'));
  hospital.addPatient(Patient(id: 'P5', name: 'سامر فهد', age: 52, doctorId: 'D1'));

  hospital.addPatient(Patient(id: 'P6', name: 'نور الهدى', age: 60, doctorId: 'D2'));
  hospital.addPatient(Patient(id: 'P7', name: 'آدم كريم', age: 6, doctorId: 'D3'));

  hospital.displayDoctors();

  hospital.updatePatient('P5', newAge: 53, newDoctorId: 'D2');
  hospital.displayDoctors();

  hospital.deletePatient('P7');
  hospital.displayPatients();

  hospital.deleteDoctor('D1');
  hospital.deleteDoctor('D3');
  hospital.displayDoctors();
}